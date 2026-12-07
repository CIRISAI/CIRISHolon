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

## 5. Dark matter: one mass is owed

Measured dark-to-baryon ratio `5.364 +- 0.065` (Planck 2018: `0.1200 / 0.02237`). The matter share is
`1 - (n/N)^2 = 0.315` by flatness. On the record's reading (the same excess in both, equal numbers) the ratio
is one mass, `5.03` GeV. Nothing on the record, here or in the sibling repository, gives that mass. The
keystone's two unread copies would make it two states at `2.52` GeV; nothing gives that either. Simple count
ratios near the value (`16/3 = 5.333`) lie inside the error, were noticed after the data and count as zero.
Owed: the relic density of the lightest partner over the surviving spectra (campaign 87), and a derivation of
the mass on the equal-number reading. The two candidates have never been set against each other.

## 6. Not reached by hand

The size of the matter excess (it waits on the first frame, campaign 117), the quark mixing (campaign 135),
the first and second family masses (campaign 131), and the early universe's ripples (campaign 117).
