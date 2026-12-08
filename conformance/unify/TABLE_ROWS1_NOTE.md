# TABLE-ROWS-1: the fair table's owed rows, worked by hand from pieces already on the record

2026-12-07. Arithmetic only (`table_rows1/rows.mjs`, output `table_rows1/rows.txt`). No run, no new stake. Every
measured number used is named. Everything here was worked with the measured values in view, so nothing in it
is a blind prediction; where a number is new it is marked as owed to a run.

## 1. Gauge couplings: one measured, two derived

Pieces on the record: the lightest neutrino is the dark-energy scale, `m1 = rho_Lambda^(1/4) = 2.2404` meV
(`NU_GAPS1_STAKE.md`); the origin of matter sits where the three forces meet (`STEELMAN.md`, floor 7); the
seesaw chain `m1 = v_u^2 / M*` (`DERIVE_N_NOTE.md`, item 3).

- `M* = v_u^2 / m1 = 174.10^2 / 2.2404e-12 = 1.3529e16` GeV. Uses the horizon (through `rho_Lambda`) and the
  Higgs value. No coupling in it.
- Take `M_U = M*` and one coupling, `alpha_em(M_Z) = 1/127.951`. At one loop with the partners' content
  (`b = 33/5, 1, -3`): `(8/3)/alpha_U + (12/2pi) ln(M_U/M_Z) = 127.951`, so `1/alpha_U = 24.61`,
  `sin^2 theta_W = 0.2329`, `alpha_s = 0.1107`.
- The engine's two-loop run meets the measured `sin^2 theta_W` and gives `alpha_s = 0.1196` at
  `M_U = 1.494e16` (`MASSES1_RESULTS.md`). Moved to `M_U = M*` by the one-loop shift:
  **`sin^2 theta_W = 0.2317` (measured `0.23122`), `alpha_s = 0.1179` (measured `0.1180 +- 0.0009`).**
- A smooth GUT measures two couplings to get the third. The frame measures one.
- Owed: the engine's two-loop run started from `M_U = M*` and `alpha_em` alone (the numbers above are a shift of
  an existing run, not that run). And the chain uses a unit coupling in `m1 = v_u^2 / M*`; with the engine's own
  coupling `0.601` and running `0.824` the same seesaw gives `0.667` meV at `M*`, the factor `3.36` that campaign
  130 reads. The one-coupling result stands or falls with that campaign.

## 2. Neutrino masses: all three values, with no neutrino measurement in them

On the record already (`NU_GAPS1_STAKE.md`, R2): `m1 = 2.2404` meV, `m2 = 4 m1 = 8.96` meV,
`m3 = (12 + 6 sqrt 3) m1 = 50.17` meV, sum `61.37` meV; gaps `7.529e-5` and `2.5118e-3 eV^2` against the measured
`7.49 +- 0.19` and `2.513 +- 0.020` (NuFIT 6). The rule is mass `= 1 / g^2`, `g = 1 - v`, `v` the pattern's
speed along the line of a read that moves at light's speed.

What the keystone adds, by hand:
- A read plane of fixed thickness moving at speed 1 passes a pattern moving at `v` along its line in a time
  proportional to `1 / (1 - v)`. The dose a pattern takes in one pass is its time in the plane, so the dose,
  and with it the coupling to the heavy state, goes as `1 / g`.
- The seesaw squares it: with one heavy mass shared, light mass `= coupling^2 / M`, so mass goes as `1 / g^2`.
  That is the rule's form. NU-DERIVE-1 found no derivation because the record then had no read that moves; the
  keystone's read is a plane keeping the walk's front speed.
- The three values of `v` are the three axis speeds paper 2 proves a returning pattern can have: `1`
  (periods 8, 16, 32), `0` (period 4 at rest) and `3^(-1/2)` (periods 3 and 6).
- Owed: why the fast pattern is the one moving against the read and the `3^(-1/2)` pattern the one moving with
  it (the signs are chosen in the stake, not derived), and the stake's own R3. Campaign 131's drifting plane
  reads the dose law itself.

## 3. The Higgs mass: the partner window brackets it

Leading logarithm, no mixing, tan beta 50: `m_h^2 = M_Z^2 cos^2(2 beta) + 3 m_t^4 / (2 pi^2 v^2) ln(M_S^2 / m_t^2)`.
Over the partner window `833` to `2764` GeV (`ONE_CONTENT1_RESULTS.md`) with the running top mass `163.5` GeV:
`118.9` to `135.8` GeV; `127.4` at `1500` GeV. Measured: `125.25`. With the pole mass the formula overshoots
(`123.7` to `143.7`), as it is known to. Owed: the value per surviving spectrum with mixing (campaign 88).

## 4. Strong CP: exact at rank one

At rank one the up and down mass matrices each have two zero eigenvalues, so `det M = 0` and the angle
`theta` can be turned away: it is unobservable, exactly. CONVERGENT FINDING: the massless-quark solution
('t Hooft 1976). In the world the light quarks have mass, so the statement that must hold is that whatever
breaks rank one leaves `arg det(M_u M_d) = 0` while giving the quark mixing its phase. That is a kill
condition for campaigns 131 and 135, written here before either reads.

## 5. Dark matter: the complete sixteen, one for each baryon

Worked on the research lead's instruction of 2026-12-07 to solve the row outright. The value was in view
throughout; `table_rows1/dark.mjs`, output `dark.txt`.

**The statement.** A baryon is a closed set of three words, one of each colour: a balanced load that keeps a
whole charge (`CLAUDE.md`, step 3). The sixteen words of a generation, taken together, are the larger closed
set: their charges sum to exactly zero and their `B - L` sums to exactly zero. A complete sixteen is balanced
in everything, so no force reads it. It gravitates and does nothing else. That is dark matter, and it is the
sibling record's reading in the walk's terms: the paper the books are written on.

**The amount.** Each word of a closed set costs the same to hold. A proton is three words, so a word is a
third of a proton, `312.8` MeV (the constituent-quark mass, CONVERGENT FINDING). A complete sixteen is
sixteen words, `16 m_p / 3 = 5.004` GeV. One sheet for each thing written on it: one sixteen for each baryon.
So **dark to baryon `= 16/3 = 5.333`**, against the measured `5.364 +- 0.065` (Planck 2018), `0.48` sigma.
The baryon share of matter is `3/19 = 0.1579` against `0.1571`.

**The same number twice.** The sum of the squared charges over the sixteen is `16/3`, and so is the sum of
squared `B - L`; a proton's squared charges sum to `1`. Counting words and summing squared charge give the
same ratio.

**What follows.** With `16/3` in place of the measured ratio in `DERIVE_N_NOTE.md`'s line, the matter content
is fixed by `eta`, `T0` and the proton alone: `Omega_m h^2 = 0.1413`, `N = 1.0231e61`, `Omega_Lambda = 0.689`.
The record's two older candidates are set aside by it: the equal-number mass `5.03` GeV was this same unit
read as a particle, and the lightest partner need not be the dark matter.

**What a measurement can say.** No direct-detection signal, ever, at any mass. The ratio is the same at every
epoch. A measured ratio outside `5.333` once its error is `0.02` ends it.

**The two premises it stands on,** each a run on the walk: that a closed set's cost is equal per word (the
three-word set against the sixteen-word set), and that one sixteen is laid down for each baryon. Campaign 136.

## 5b. With dark matter locked: what follows (`table_rows1/next.mjs`, output `next.txt`)

1. **The matter of the universe is one measured number.** From `eta = 6.10e-10` alone, with `T0` as the clock:
   `Omega_b h^2 = 0.02232`, `Omega_c h^2 = 0.11905`, `Omega_m h^2 = 0.14137`, matter and radiation equal at
   `1 + z = 3379`. Measured: `0.02237(15)`, `0.1200(12)` (`0.11933(91)` with the galaxy surveys),
   `0.1430(11)`, `3402(26)`. The standard model of cosmology measures the dark density as its own number;
   here it is `16/3` of the baryons.
2. **The expansion rate follows from the meeting scale.** The record's chain `rho_Lambda^(1/4) = v_u^2 / M`
   with the matter above gives `h = 0.673`, `Omega_Lambda = 0.687` at `M = 1.353e16` GeV, and `h = 0.592`,
   `Omega_Lambda = 0.597` at the engine's two-coupling scale `1.494e16` GeV. `rho_Lambda` goes as `M^-4`, so
   a tenth in the scale is four tenths in the density: the chain fixes the expansion rate to about a tenth,
   and the same relation was used in section 1 the other way round. It can be spent once: either the
   expansion rate is derived from two couplings, or one coupling is derived from the expansion rate.
3. **The count of measured numbers for the background universe:** the standard model of cosmology has four
   (baryon density, dark density, expansion rate, dark energy). The frame has one, `eta`, and the join reads
   `eta` back as the horizon to within its band (`FRAME_CHECKS1_RESULTS.md`: `0.64` to `1.89`).
4. **Noticed, not derived:** today's shares sit on nineteenths, `Omega_Lambda = 13/19 = 0.6842` against
   `0.6847(73)` and `Omega_m = 6/19 = 0.3158` against `0.3153(73)`. The shares change with time, so the
   geometry cannot force them unless it also says what marks now. It is written here as a question for the
   clock, the one reading `DERIVE_N_NOTE.md` says is still taken from measurement.
5. **A share for the excess.** If a `B - L` excess is spread over the sixteen in proportion to charge, the
   baryons' part is `sum B^2 / sum (B - L)^2 = (4/3) / (16/3) = 1/4`, where the standard counts are `28/79`
   and `8/23`. Whether the walk's read spreads it this way is a run; the first-heat instrument uses the
   standard count.

## 6. The remainder, tracked down by hand (`table_rows1/remainder.mjs`, output `remainder.txt`)

**The size of the matter excess.** The join reads `eta` as the horizon, and the record has it at three values
of tan beta: `1.8899`, `1.4512`, `0.6367` of the measured horizon at `48.9`, `50`, `55`. It is exactly `1` at
tan beta `51.8` to `52.3` (parabola and straight line through the three points). So the excess, the horizon
and tan beta are one relation with no slack: given tan beta near `52` the measured excess is the measured
horizon. Owed: the join run at tan beta `52`, and the top and bottom masses there.

**The join against the keystone.** They differ by `1.961` in the coupling and `3.845` in the washout. The
neutrino rule's first two rates are `1 : 2`, which is `4` in the washout: `4 x 0.74466 = 2.979`, inside the
join's band of `2.02450` to `4.04901`; twice the keystone's `104.574` GeV is `209.148` GeV against the join's
`205.050` (band `172.426` to `243.847`). Campaign 130 reads it. Noticed after its freeze; the stake is as frozen.

**The neutrino rule's signs.** With the read a plane moving at light's speed and the dose its time on a
pattern, every sign has a place:

| pattern | `g = 1 - v` | mass, lightest `= 1` | what it is |
|---|---|---|---|
| fast, with the read | `0` | unbounded | the read never leaves it: the heavy state, the copy the keystone's read sits on |
| period 3 or 6, with the read | `0.4226` | `22.392` | the third neutrino |
| at rest (and 3 or 6 with no part along the line) | `1` | `4` | the second |
| period 3 or 6, against the read | `1.5774` | `1.608` | the stake's R3: a fourth state at `3.60` meV, or the mirror reading of the third |
| fast, against the read | `2` | `1` | the lightest |

The fast pattern moving with the read is not a choice left out: it is the heavy state itself. What is still
owed is R3, the fourth row. Antimatter is the frame read backward, which turns "against the read" into "with
the read"; whether that makes the fourth row the third's own mirror and not a new state is a run.

**The quark mixing and the lepton mixing, at rank one.** One read gives the same matrix to up and down, so the
quark mixing matrix is the identity: the measured angles are small, `0.2250`, `0.0418`, `0.0037`, and all of
them belong to the breaking (campaign 135). The neutrinos get their masses from the rule, pattern by pattern,
not from the read's matrix, so the leptons are not aligned and their mixing is large. The heavy direction is
`(1, 1, 1) / sqrt 3`, a third on each copy. CONVERGENT FINDING: Fritzsch and Xing's democratic mixing,
`sin^2 theta_23 = 2/3`, `sin^2 theta_12 = 1/2`, `theta_13 = 0`, against the measured `0.45` to `0.56`, `0.307`,
`0.022`. Small quark mixing and large lepton mixing come out at this order; the solar angle and `theta_13` do
not, and belong to the breaking.

**The last coupling and the early universe's ripples.** Nothing on the record reaches the value of the one
coupling still measured, or the size and tilt of the ripples. The second waits on the first frame (campaign
117). These two, with the light families' masses, are what is left.
