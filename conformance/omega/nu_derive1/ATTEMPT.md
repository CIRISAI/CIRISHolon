# NU-DERIVE-1 attempt: can the walk's own objects give the neutrino mass rule?

Judged against `conformance/omega/NU_DERIVE1_CRITERIA.md`. The rule under judgement is in
`NU_GAPS1_STAKE.md`: mass `1/g^2`, `g = 1 - v`, for three chosen patterns. Written 2026-12-06. The checks
are in `checks/`. Every check prints its ratios before it compares them with `1 : 4 : 22.3923`.

## Outcome: N (no derivation)

**In plain words.** The record has no read that moves through space. The record's read acts on an
internal vector of every mode at once: the flavour vector in NODES-READ-1, and the Bloch axis in
HELD-READS-1. It has no position and no speed. So "the read meets the pattern every `T ∝ 1/(1 - v)`
frames" cannot be built from the record. The velocity routes (a), (b) and (c) all need a new object:
a read placed at one point and moved one cell per frame along a chosen line. Criterion 1 fails for
them.

The routes that use only record objects, (d) and (e), give no `1/g^2`. They do not even give a
function of `v`:

- The flavour read model's turn depends on the momentum, not the period class.
- The spinor read adds no energy to the patterns it holds.
- The walk's own rest energy gives the rule's lightest pattern zero mass.

Two constructions with the added read do reach `1 : 4 : 22.3923`. Each needs at least five
further choices, and each was picked out of 16 candidate assignments knowing the target. Neither
removes the fourth state, which stays at `1.6077 m1`. Neither selects the three patterns: every
period-4 speed and every component across the line gets a mass. NU-GAPS-1 stands as it is: a frozen
prediction whose form is assumed.

## What was checked first (check 0, `checks/check0_foundation.py`, all pass)

These copies of the record's objects match the record before anything is built on them:

- **Frame.** The quaternion `U = ABCBA` equals paper 2's closed form to `3e-16`.
- **Census.** The census at `L = 32` matches paper 2's Corollary: 4, 4, 48, 5768, 48, 48, 96, 192, and 26560 that never return.
- **Speeds.** Periods 8, 16 and 32 move at speed 1, periods 3 and 6 at `(2/3)^(1/2)`, and period 4 at 37 speeds from 0 to 1.
- **Turn.** `G` summed over the SUBS table equals NODES-READ-1's closed form.
- **Read map.** It reproduces NODES-READ-1's half-lives of 141.8 to 142.0 beats and its weak-turn law.

One gate was corrected before any result was read. My first version gated on the stake's own paper
estimate, `4.98e-3`. The run's results superseded that estimate, so the gate now uses the results.
Each item has a planted fault (a sign error, a loose tolerance, a missing `1/sin w`, `g = sin^2`, a
read along z), and each fault is caught.

## Route (a): a read that passes the pattern periodically (`checks/check_a_meeting.py`)

**Added object (A0).** A read placed at one point, moving at speed 1 along a line, on a ring of `L`
cells.

- **A1 (exact).** The read meets the pattern every `T = L/(1-v)` frames. It never meets a
  co-moving pattern.
- **A2.** Suppose the read acts every frame on whatever is under it. Then the time-averaged dose is
  `1/L` for every `v < 1` (measured `1.000` to `1.001`). The meeting rate `∝ (1-v)` exactly cancels
  the time spent inside the packet `∝ 1/(1-v)`. **Ratios `1 : 1 : 1`.**
- **A3.** Suppose instead the read is the record's map `R(n, e^-h) Rz(phi)`, applied once per meeting,
  with a coherence turned at `Omega` per frame in between. The rate per frame is
  `rho = Gamma(Omega T, h)/T`, with `h = 2/512` from the record.
  - Weak turn (`Omega L = 1e-4`): ratios **`1 : 2.0005 : 4.740`**, fourth `1.268`. The exponent in `1/g` is `+1.000`. This is the Zeno law, rate `∝ T`; the record's own weak-turn formula `phi^2 S coth(h/2)` gives it.
  - Fast turn: ratios **`1 : 0.500 : 0.211`**. The exponent is `-1`.
  - Over every `Omega L` from `1e-5` to `1e2`, the largest `m2/m1` is `2.495` and the largest `m3/m1` is `6.23`. No regime reaches 4.
  - My first-run gate said "the exponent never exceeds 1". It **failed**: the crossover bump reaches `1.319` (`check_a_meeting.first_run.out`). It was replaced by the decisive scan above.
  - The read shifts the quasi-energy by only `1e-6` to `1e-8`, with mixed signs. Its scaling is close to `g^2`, as in A5.
- **A4.** A fixed first-order kick at each meeting shifts the energy by `eps g/L`: **`1 : 0.5 : 0.211`**.
- **A5.** Suppose the read is a coupling `eps sigma_x` at each meeting, with splitting `Delta`. The
  exact Floquet second-order shift `∝ g^2` holds when `Delta T << 1`: **`1 : 0.2507 : 0.0448`**. That is
  the reciprocal of the rule.
  - On the walk the patterns' own frequencies are of order 1 per frame. So `Delta T >> 1` at any box,
    and the shift becomes resonant with no power law (the rows at `Delta = 0.2` and `1`).

The planted faults are caught: a read moving at `-1`, a co-moving pattern, `Gamma` linearised in `T`,
and a commuting kick. A recheck of the text against the output also found this: the second plant in
A3 (squaring the rate) is not a fault planted in A3's own computation. It only shows that the scan
could have seen a value of 4. The linearisation plant is the real fault test for A3.

**What route (a) does to the states, read straight from the formulas:**

- Every period-4 speed gets its own mass (37 values at `L = 32`).
- So does each line component of the 3-or-6 patterns (`0` and `±3^(-1/2)`).
- The co-moving pattern: under A3 its rate goes to 0, and under A4 its kick is never applied.

No selection comes out of the calculation.

## Route (b): seesaw (`checks/check_b_seesaw.py`)

**The record's seesaw.** In FRAME-JOIN-1, `m = v^2/M*` with `M* = T*` and `m_D = y v`, `y = 1`. No
quantity in it carries a pattern label, so it gives one mass, the lightest. Across three patterns
that is **`1 : 1 : 1`**.

**Putting in a pattern dependence.** Write `M ∝ g^a` and `m_D ∝ g^b`, so that `m ∝ g^(2b-a)`. Of
the 25 integer pairs `(a, b)`, 3 give `g^-2`.

**Feeding in route (a)'s scalings.** Route (a) supplies four scalings: `g`, `1/g`, `g^2` and `g^0`.
Assigning one to `M` and one to `m_D` gives 16 assignments. **2 of the 16 give `1 : 4 : 22.3923`.**

- **S:** `M ∝` the second-order shift of A5 (`g^2`), with `m_D` fixed.
- **Z:** `M` fixed, with `m_D ∝` the Zeno rate of A3 in the weak regime (`1/g`).

Both give the fourth state **`1.6077`**. No assignment that hits the rule removes it, because every
power of `g` gives `g = 1 + 3^(-1/2)` a finite mass.

**Choices construction Z needs, counted:**

1. The point read moving at speed 1 (A0).
2. Its direction against each pattern.
3. One `Omega` for all three patterns. The record's turn is `delta G(k)`, and `G` runs from `0.153` to `24.0` inside the light-speed class alone (check d). That is a factor of up to `2.5e4` in the ratios.
4. The weak regime, `Omega L` at or below `1e-4`. At `1e-3` the ratios are already `2.05` and `5.91`.
5. A decay rate taken as a Dirac mass.
6. A heavy mass that does not depend on the pattern.
7. The choice of three patterns.

**Choices construction S needs:**

1. A0.
2. A non-commuting kick.
3. `Delta T << 1` with one `Delta` for all patterns. The walk's own `Delta` violates this.
4. The heavy mass taken as a shift of the light pattern itself.
5. A fixed `m_D`.
6. The choice of three patterns.

## Route (c): Doppler (`checks/check_c_doppler.py`)

A point moving one cell per frame along `±e_a` sees the frequency `Omega = wrap(w - k.u)`. All
returning modes at `L = 32` were checked.

- **Co-moving patterns** are seen frozen up to sign: `Omega` is 0 or `pi`. My first gate, `Omega = 0`,
  missed the `pi` cases, which come from the momenta at `pi`. The gate was revised and the miss is
  recorded in `check_c_doppler.first_run.out`.
- **Not a function of the class.** In all 80 (class, `v.u`) cells, `|Omega|` takes more than one value:
  - light speed against the read: 7 values (`pi/8` to `7pi/8`);
  - rest: 17 values;
  - 3/6 with the read: `pi/12` and `11pi/12`.

  Choosing representatives lets `m2/m1` range from 0 to 8.
- **Continuum.** `E - p = m((1-v)/(1+v))^(1/2)`, checked in sympy. The seen frequency is the mass
  times a Doppler factor. It needs the mass as an input and does not output it.

## Route (d): the record's own reads, no new object (`checks/check_d_readmodel.py`)

**D1, the flavour read model, on the frame's returning modes.** `G(k)`, the decay per beat and the
phase all vary inside each class:

| class | values of `G` | range of `G` |
|---|---|---|
| light speed | 42 | 0.153 to 24.0 |
| rest | 17 | 12 to 20 |
| 3/6 | 6 | 4.34 to 23.66 |

The decay saturates near `1.25 h` for almost every mode. The model has no velocity in it.

**D2, the spinor held read.** For a mode the read leaves free, the eigenvalues are
`{1, e^-h e^(±2iw)}` to `2e-15`. The read adds no energy, and it adds the same width `h` to every
pattern. For modes it does not leave free, the shift of the turning angle is at most `6e-6` per frame.
Which classes each read leaves free on the frame:

| read | classes left free |
|---|---|
| `e_2`, `e_3` | 8/16/32, rest, moving period 4 |
| `e_1` | 8/16/32 and moving period 4, not rest |
| diagonal | none |

So no read leaves all three of the rule's classes free, and none leaves the 3-or-6 patterns free on the
frame. HELD-READS-1 finds that the diagonal read on beat P holds only periods 3 and 6. The record's
selection by reads therefore cuts across the rule's three.

My first run had an eigenvalue-matching bug at `2w = pi` and a rounding bug in D3. Both were fixed;
the miss is in `check_d_readmodel.first_run.out`. The output still carries a divide-by-zero warning: a
weak-turn light-speed mode has phase 0, so the phase ratio is unbounded.

## Route (e): the walk's own rest energy (in `check_d`)

Take `m = w (1 - |v|^2)^(1/2)`. This is a function of the pattern built from the frame alone. One
choice is made: the relation `E = gamma m` applied to lattice `w`.

| class | rest energy |
|---|---|
| 8/16/32 | 0 |
| rest | `pi/2` |
| period 6 | `0.6046` |
| period 3 | `1.2092` |

The rule's lightest pattern gets no mass. The values are in lattice units, with no neutral label and
no route to meV. I do not count it as P: it is not the mass of a neutral state under a read. The lead
may judge otherwise. If it were counted as P, it would say the rule is not the walk's.

## Look-elsewhere

About 30 candidate mass functions were evaluated:

| route | candidates |
|---|---|
| (a) | 5 |
| (b) | 16 assignments, plus 25 exponent pairs as bookkeeping |
| (c) | 3 |
| (d) | 3 |
| (e) | 1 |

Two hit the rule's ratios. Both are in (b), both rest on choice A0 and five or six more, and both
were found knowing the target. Their standing is zero.

One coincidence should not be read as a result. The Zeno rate in A3 gives `1 : 2.0005 : 4.74`, which
are the square roots of the masses that NU-GAPS-1 reports as already seen. That match exists because
`1/g` is the square root of `1/g^2`. It is not independent evidence.

## Prior art

The standard pulsed-measurement Zeno law is `Gamma(tau) ≈ tau <ΔH^2>` at short `tau`
(arXiv:quant-ph/0411145; arXiv:quant-ph/0101044). I have read these only as search summaries.
Check A3 rederives the same law from the record's map without them.

## What to try next

1. **A spatially local read.** Make "what a read is" (CAMPAIGNS item 75) a record object, with a
   position and a speed, under its own stake. Only then can route (a) meet criterion 1. Prediction from
   A2: a read with a continuous dose carries no `v` dependence at all.
2. **A selection mechanism.** Even route (a) gives a mass to every period-4 speed, every line component
   and the fourth state. A selection, for example by which read leaves which class free, has to come
   first. D2 already shows that the record's reads do not single out the rule's three.
3. **Route (d) on beat P.** Run it on beat P's census (HELD-READS-1's 108 diagonal-held modes) rather
   than the frame's, since the read model lives on the beat.
