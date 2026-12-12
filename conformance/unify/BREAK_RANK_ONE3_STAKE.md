# BREAK-RANK-ONE-3 stake: a turn of the walk off three, and the masses it gives the two light families

Campaign 131. Draft of 2026-12-11, committed alone before any code of this campaign and before any read on its
carrier. Numbers marked **[arithmetic]** were done in Node off the staked point (`c131b/turn.mjs`, one mode of an
`L = 15` box; `c131b/three.mjs`, three numbers and no walk). The instrument recomputes each.

witness: `ForcedThree.tripled_is_driven` (the keystone's walk `U(3k)` is the walk driven at three whole hops).
witness: `ForcedThree.step_three_keeps_class` (a hop of three cells keeps a site's class).
witness: `OneClass.one_class_read` (a read on one class of sites leaves the other two alone).
witness: `DriveProgram.driven_frame_scaled_mode` (the walk driven by whole hops `m` is the frame at mode `m k`).
These theorems carry the hypothesis of whole hops. The run constructs the case off it: one direction of the walk
at the setting `3 (1 + eps)`, built by the instrument as a sub-step size on the carrier below. No line here reads
what the theorems prove; gate G-ZERO holds the instrument to them at `eps = 0`.

## 0. The record this stake stands on

- **KEYSTONE-1** (K-RANK-ONE, a hit under amendment 1): on `U(3k)` one plane read gives the three copies the rates
  `(Gamma, 0, 0)`, `Gamma_1 = 1.194707e-1` for each unit of `h`, on 1,296 of 1,296 modes at `L = 12`.
- **BREAK-RANK-ONE-1** (frozen 2026-12-07): D7-DOSE and D8-TWO-EQUAL fired. A read that drifts and a second read
  give masses in the ratio of their doses, diagonal in the classes. Its section "Later campaigns" names this
  campaign: "BREAK-RANK-ONE-3: B6 below the read's rate ... It needs a copy split below `ell h = 4.68e-4` a beat with
  a source the record names; the record names none."
- **T1, T2, K-T** (MOVING-READ-1; restated in BREAK-RANK-ONE-1): on `U(3k)` every channel diagonal in position keeps
  the three classes apart at every order. **A contact that kicks is diagonal in position, so on the exactly tripled
  walk it keeps the classes at every order**: closed here on paper, as B3 was. A contact that makes a thing anew
  along the read's axis (`WordCost.pump_is_contact`) feeds the read's own class. So the one thing that moves weight
  between the classes is a hop that is not three cells: the walk at a setting off three.
- **The source, named.** `CLAUDE.md`, step 10: "Turn the walk a fraction further along one direction, and its speed
  limit along that direction becomes one plus that fraction." The forced three (2026-12-09,
  `conformance/unify/FORCED_THREE.md`): the tripled walk is the walk driven at three, and a contact turns the walk
  exactly as far as its kick is proportional to the thing's own mode (`ForcedThree.kick_proportional_is_turn`).
  The turn is a frame object with a size, and the size is the hand's debt (campaigns 44, 133). This stake reads
  what a turn of any small size does to rank one. It reads no size of the turn.

## 1. The question

The walk at the setting three holds three exact copies of every word, and one read gives one of them a mass. Turn
one direction of that walk the fraction `eps` further. What masses do the other two copies take, at what order in
the turn, and are the two alike?

## 2. Definitions, fixed before any run

- **Carrier T(eps).** V-C (`U(3k)`: beat P with every sub-step three times larger, start 0) with every sub-step
  along direction 1 at its size times `1 + eps`. T(0) is V-C. `L = 12` (`f = 1/24`).
- **The read.** Channel (a), C1, spin axis `(1,1,1)/sqrt 3`, place 0, `c = 0`, read first and then the walk, one
  read a beat on C3's plane (AS1's schedule), at `h = 2/512`, the record's read.
- **Modes.** The 1,296 modes of the `L = 12` grid off V-C's cone, AS1's.
- **Copies.** `r = 0, 1, 2` at `q = 4 pi r / 3` on the block's diagonal. `u_r` is band `+` of T(eps)'s own period
  at copy `r` and `E_r` its eigenphase for a beat.
- **The split.** `D = (E_2 - E_0) / 2` for a beat, and the bend `eta = (E_2 - 2 E_1 + E_0) / (E_2 - E_0)`.
- **The read's rate.** `Gamma = Gamma_1 h = 4.66682e-4` a beat, the record's read. `x = |D| / Gamma`, mode by mode.
- **The three-level form.** On the three copies, `H = diag(E_r) - (i Gamma / 2) v v^T` with
  `v = (1, 1, 1) / sqrt 3` in the basis `|r, u_r>`. Its three right eigenvectors are `R_v` (the heavy one, the
  largest rate) and `R_+`, `R_-` (the two light ones, ordered by the real part of the eigenvalue).
- **Rates.** For a start `R`: `G` is minus the least-squares slope of `ln F(t)` over beats 64 to 512 (`rate_fit`),
  `F` the fidelity with the start. `G_v`, `G_+`, `G_-` are the three. Under R-ONE a rate is a mass, so
  `G_+ / G_v` and `G_- / G_v` are the two light masses over the heavy one.
- **Rungs.** `eps_j = eps_* 2^j`. `eps_*` is the fraction at which the median of `x` over the modes is `1/64`,
  found by the referee by bisection on `E_r` before any read. **Staked rungs:** `j = 0, 1, 2, 3` (median `x` of
  `1/64`, `1/32`, `1/16`, `1/8`), the side where the split is under the read's rate. **Reported beside, staked on no
  line:** `j = 4, 6, 8, 10` (median `x` of `1/4`, `1`, `4`, `16`), across the crossover.
- **The exponent** `p`: the least-squares slope of `ln(G / Gamma)` against `ln x` over every mode, both light
  starts and the four staked rungs.
- **The likeness** `rho`: at each mode and staked rung, the smaller of `G_+`, `G_-` over the larger.

**On paper, before any run.**

- The three copies split in a straight line. Turning direction 1 by `eps` adds to copy `r`'s sub-steps along that
  direction a half-angle that grows by the same amount from each copy to the next, so `E_r = E_0 + r D` at first
  order in `eps`: the pattern `(0, D, 2D)`. **[arithmetic: off the point, `D = -0.851 eps` and
  `(E_2 - E_0) / (E_1 - E_0) = 1.986` at `eps = 1e-4`, going to `2` with `eps`; `eta = -69 eps`.]**
- For the pattern `(0, D, 2D)` the three-level form gives the two light rates equal at every `x`, by the mirror
  that swaps copies 0 and 2. **[arithmetic: `G / Gamma = 3.256268e-4`, `1.303781e-3`, `5.235599e-3`, `2.127570e-2`
  at `x = 1/64`, `1/32`, `1/16`, `1/8`, against `(4/3) x^2 = 3.2552e-4` to `2.0833e-2`; the three rates sum to
  `Gamma`; across the four the slope is `2.010`.]** It is the record's own form (BREAK-RANK-ONE-1, "Later
  campaigns": `(4/3) D^2 / Gamma` each for `(0, D, 2D)`).
- A bend `eta` splits the two light rates by `3.4 eta` of themselves. **[arithmetic: `0.966`, `0.904`, `0.728` at a
  bend of `0.01`, `0.03`, `0.1` of `2D`.]** At the staked rungs the bend is under `1e-2`.
- What the form leaves out: the read's returns within the three copies, `3f = 0.125` of a rate, the same at every
  rung.

## 3. The instrument and the gates

The instrument is campaign 131's, unchanged: S1X **lane R**'s certified WebAssembly kernel (`kernel.wasm`
`6e83934a...0481`) answering requests through its runner (`mr1_run.mjs` `ce93adce...a5be`), both bound by digest as
BREAK-RANK-ONE-1's amendment 1 binds them. The request language already carries any sub-step sizes and any start
and fidelity vectors (`B` requests). New here: a referee stage that builds T(eps), the copies, the three-level form
and its eigenvectors with MOVING-READ-1's bound functions and writes the requests, and a Node host that fits and
reads the lines. The referee is Rust; the reads are the kernel's. No device step is taken; lane R's device lane is
held to the same bits by XR6.

A red gate or an unconvicted plant means no staked read is taken.

- **G-ZERO, the keystone again.** At `eps = 0`, through the new referee stage, AS1's class rates:
  `(1.194707e-1, <= z_R, <= z_R)` on 1,296 of 1,296 modes, with BREAK-RANK-ONE-1's `a(h)` and `z_R = 1.3642e-11`.
- **G-BITS.** On a draw of 32 modes at rung `j = 2`, the referee in kernel mode and lane R give the same series bit
  for bit, 96 of 96.
- **G-TURN.** EXACT: every request's carrier is T(eps_j) to the bit. The host rebuilds the 15 sizes from `eps_j` and
  compares them with the request's own; 0 may differ.
- **G-EIG.** The referee's eigenvectors solve the three-level form: `|H R - lambda R| <= 1e-12 |R|` at every mode
  and rung, and the three rates sum to `Gamma` within `1e-12 Gamma`.
- **G-TWO.** The two light starts are two states: `|<R_+ | R_->| <= 1/2` at every mode and staked rung. On paper it
  is `x` to leading order, at most `1/8` at the median.
- **G-RUNG.** The median of `x` over the modes at rung `j` is `2^j / 64` within one part in a thousand, the
  bisection's stop.

## 4. Plants

Each plant is nonzero in the sector its gate or line reads, and each is read as its gate or line is read.

- **P1 (G-ZERO):** the read diluted (BREAK-RANK-ONE-1's G-OCT plant, channel 2). The pin must fail on every mode.
- **P2 (G-BITS):** one sub-step's size in the referee's copy moved by one part in `10^9`. The series must differ.
- **P3 (G-TURN):** the turn applied to all three directions. G-TURN must fail on every request.
- **P4 (G-EIG):** the light starts taken as the eigenvectors of the split alone, without the read's term. The
  residual must exceed the bar at every staked rung.
- **P5 (G-TWO):** the second light start replaced by the first. G-TWO must fail on every mode.
- **P6 (G-RUNG):** `eps_*` doubled. G-RUNG must fail at every rung.
- **P7 (line S):** the rungs taken at `eps_* 2^(j/2)` and read as `eps_* 2^j`. Line S must leave S-SECOND.
- **P8 (line F):** the reader's second light rate divided by four. Line F must leave F-ALIKE.

A plant fails when its gate or line stays green with the fault planted; 0 of the 8 may be left green.

## 5. Forecast

S-SECOND and F-ALIKE: the two light families take one mass, second order in the turn over the read's rate,
`(4/3) x^2` of the heavy one's, with `p = 2.01` and `rho` above `0.96` at every staked rung. The masses are
`(1, r, r)`.

## 6. The lines (exactly one branch fires on each)

**Line S, the order.** With `p` the exponent of section 2:

| branch | fires when | what it states |
|---|---|---|
| **S-SECOND** | `1.5 < p < 2.5` | a light mass is second order in the turn over the read: the frozen side of the crossover, on the walk |
| **S-FIRST** | `0.5 < p <= 1.5` | a light mass is first order in the turn: the three-level form fails on the walk |
| **S-OTHER** | anything else, `p` named | an amendment decides it |

The cells' edges are the half-integers between whole orders.

**Line F, the two light families.** With `rho` the likeness of section 2, over every mode and the four staked rungs:

| branch | fires when | what it states |
|---|---|---|
| **F-ALIKE** | `rho >= 0.299` at every mode and rung | a turn gives the two light families one mass: masses `(1, r, r)`. The turn gives the second family's scale and no first family |
| **F-WORLD** | `rho <= 0.042` at every mode, at one rung or more | one turn gives two scales at once, at or under the world's largest first over second |
| **F-BETWEEN** | anything else; the modes and rungs in each cell are counted | the two differ, by less than the world's |

The edges are the record's: `0.299` is BREAK-RANK-ONE-1's unequal pattern `(0, D, 3D)`, and `0.042` is the largest
measured first mass over second (the down quarks, from the keystone's line Q: `1.9e-2` to the power `0.8`).

**Printed beside every read, deciding no line:** `G / ((4/3) x^2 Gamma)` at each staked rung; the heavy rate and
the sum of the three; the rungs across the crossover; the weight a class start leaks to the other two classes after
512 beats; `x` at which a light rate over the heavy one equals the measured second over third, with the heavy
direction's turn there **[arithmetic, three-level form: `x = 0.0524`, `0.1161`, `0.1940` for `3.7e-3` (up),
`1.9e-2` (down), `5.9e-2` (the electron's family); the heavy direction turns by `0.086`, `0.190`, `0.317`, beside the
measured mixing of the second and third families, `0.0418`]**.

## 7. What each outcome states, and what would end what

- **S-SECOND with F-ALIKE:** a turn of the walk off three breaks rank one into `(1, r, r)`. The second family's
  mass is a turn's, at `x = 0.052`, `0.116`, `0.194` for the three sectors, and the first family's is not: it is
  owed to a second breaking (campaign 131's next stake), and the mixing with it (campaign 135).
- **S-SECOND with F-WORLD:** one turn gives both light scales, the first under `0.042` of the second. A hit for
  the hierarchy from one source.
- **S-FIRST or S-OTHER** (`p` at or under `1.5`, or at or over `2.5`) ends the three-level form on the walk, and
  with it the record's reading of the crossover for the copies (`OBJECT.md`, "What the frame explains", item 5).
- **F-BETWEEN** is recorded with its counts.
- No outcome moves a row of the fair table by itself. The read goes to the research lead with its numbers.

## 8. Prior art

The democratic mass matrix and its breaking: Harari, Haut and Weyers; Fritzsch and Xing (a breaking linear in the
mass matrix, not this form); the crossover between a frozen and an interfering read: Blanchet, Di Bari and
Raffelt, as `OBJECT.md` credits them. The three-level form with a rank-one decay is the textbook form of a bright
state and two dark ones. A result here that lands on one of these is a convergent finding, credited by name.

misfits: M-PLANT-OBS (each plant names its gate or line), M-PLANT-SECTOR (each plant is nonzero in the sector the
plant acts on: the vectors and rates its own gate or line reads), M-VOLUME-SCALE (contacted: one box, `L = 12`; by
T5 the box sets the scale of every rate, so ratios at fixed `L` are read and no absolute mass),
M-FIRST-VIOLATION-ONLY (every mode and rung that misses is counted, not the first).
The regime of every number read here: `L = 12`, `h = 2/512`, channel (a) on C3's plane, one read a beat, beats 64
to 512, the split under the read's rate (`x` from `1/64` to `1/8` at the median).
