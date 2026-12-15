# NU-PASS-2 results: in one pass the read takes more from the third pattern moving with it, at the derived width and at the record's strength; per frame of contact it takes more from the one against it

Stake `NU_PASS2_STAKE.md`, frozen 2adec247 (review `nu_pass2_prefreeze/REVIEW.md`, ten findings applied in one pass);
amendment 1 (d99b9958), committed alone before the comparison was made again. Instrument: lane L, the open line
(`engine/kernel/SPEC_OPENL.md`, contract 29ba80f7; certified in `engine/kernel/OPENL_RESULTS.md`, 12b99da0), module sha256
`df62b7af84ad0371...`, referee `holon-kernel-ref::openl`. Host `nu_pass2_run/pass2.mjs`, driver `run.sh`, comparison
`compare.sh` (digests in `nu_pass2_run/HOST_SHA256`); logs `nu_pass2_run/logs/`. On the processor through the scheduler.

## The smallest piece first

A read sweeps along a line at light's speed, one cell a frame. A pattern moving the same way at `v` stays under it for
`1 / (1 - v)` frames; one moving the other way for `1 / (1 + v)`. On lane R's 32-cell ring NU-PASS-1 could not hold one
sweep: the pattern spread round the ring and met itself. Lane L is a line of 320 cells with open ends, so the read meets
every part of the pattern once.

## The finding

**One pass takes more from the member moving with the read, in the third orbit, at both strengths (P3-W, P3-R: DOSE-WITH,
as forecast).** At the derived width (`h = ln 2`, `2p = 1/2`) the expected number of reads in one pass is
`Q_with = 0.25814` against `Q_against = 0.21561` (difference `+4.253e-2`, bar `5.85e-9`); the weight the pass takes is
`W_with = 0.35602` against `W_against = 0.16754` (P3W-W: WITH, `+0.1885`, bar `2.1e-7`). At the record's strength
(`h = 2/512`) `Q_with = 4.5454e-3` against `Q_against = 1.2732e-3` (`+3.272e-3`, bar `4.6e-11`), `W` `4.5395e-3` against
`1.2541e-3` (P3W-R: WITH). Under the reading fixed before the run, that is the rule's member: the third orbit carries the
mass of the pattern moving with the read, `12 + 6 sqrt 3 = 22.392` times the lightest, `50.17` meV.

**Per frame of contact the read takes more from the member against it, at both strengths (P3N-W, P3N-R: AGAINST; no
forecast).** `N = Q / D`, the take over the frames the pattern spends under the read: at `ln 2`, `N_with = 0.21976`,
`N_against = 0.66268` (`N / 2p = 0.440` and `1.325`); at `2/512`, `3.8696e-3` against `3.9132e-3` (difference `-4.36e-5`,
1.1 % of the rate, bar `9.0e-11`). The member moving with the read sits under it longer and is read less often in each of
those frames: at `ln 2` the strong read saturates on the long dwell. Beside it, the weight taken per frame of contact,
`-ln(1 - W) / D`: `0.3747` (with) against `0.5636` (against) at `ln 2`, the open line's counterpart of NU-DOSE-1 A4's
periodic rate, where the against member's was also the larger.

**One pass carries the record's dose law, `1 / g` (DL: G-LAW, the check met).** At `h = 2/512`, `N / 2p - 1` is `-0.0074`
(third, with), `+0.0037` (third, against), `0.0000` (rest), against the scale `0.01833`. The free plane weight summed over
the pass equals the packet's dwell law `D = (1/2) <1 / (1 - v)>` to nine figures (`1.174641351`, `0.325358649`, `0.5`,
`0.25`). The ratio of the two takes at `2/512` is `3.570`, the packet's dwell ratio `3.610` (its speeds spread from `-0.707`
to `+0.707`), `2 + 3^(1/2) = 3.732` in the limit of no spread. On the periodic block (NU-DOSE-1, line D) the first-order
take had no `1 / g`; on the open line it is the whole of it.

## Every line

| line | branch fired | numbers |
|---|---|---|
| P3-W, take of one pass, third, `ln 2` | **DOSE-WITH** (as forecast, met) | `0.258141` vs `0.215608`; `+4.253e-2`, bar `5.85e-9` |
| P3W-W, weight taken, third, `ln 2` | **WITH** (as forecast, met) | `0.356023` vs `0.167539`; `+0.18848`, bar `2.10e-7` |
| P3N-W, per frame of contact, third, `ln 2` | **AGAINST** | `0.219762` vs `0.662678`; `-0.44292`, bar `1.15e-8` |
| P3-R, take of one pass, third, `2/512` (check) | **DOSE-WITH** (met) | `4.54538e-3` vs `1.27320e-3`; `+3.272e-3`, bar `4.56e-11` |
| P3W-R, weight taken, third, `2/512` | **WITH** (as forecast, met) | `4.53946e-3` vs `1.25411e-3`; `+3.285e-3`, bar `2.10e-7` |
| P3N-R, per frame of contact, third, `2/512` | **AGAINST** | `3.86959e-3` vs `3.91323e-3`; `-4.364e-5`, bar `8.96e-11` |
| P1-W, first orbit, `ln 2` (check) | **AGAINST** (met, as the review computed) | with `0.110778` (144 frames) vs against `0.250000` (32 frames) |
| P1-R, first orbit, `2/512` (check) | **WITH** (met, as the review computed) | with `4.76588e-2` vs against `1.05840e-3` |
| DL, dose law, `2/512` (check) | **G-LAW** (met) | `N/2p - 1`: `-0.00745`, `+0.00375`, `0.00000`; bar `0.01833` |

The first orbit's member with the read rides it at exactly light's speed: one pass never ends. At `ln 2` the first read
empties its site (`Q_with = 0.110778`, the site's weight `w_0 = 0.1108`; its flipped share leaves at `-1`, `sum w- = 0`);
the member against it is read once in passing and its flipped share then rides the read and is read again
(`Q_against = 0.2500`, its two spin sectors `0.2500` each). At `2/512` the comoving member, read every frame, takes the
more. The rest row: `Q = 0.25` and `1.9493e-3`, `N / 2p = 1.000` at both strengths.

## Gates (in the stake's order; each green, each plant convicted)

| gate | read | plant |
|---|---|---|
| G-TIER | module `df62b7af...`; lane L's five tier gates green | theirs, each convicted |
| G-RING | on a ring of 32 half-cells lane L gives NU-DOSE-1's `G_with = 1.149279335e-4`, `G_against = 1.149278490e-4`; against the fork live `1.0e-16`, `1.7e-16` (bar `3.56e-12`); `Delta_3 = -8.442251e-11` against the fork's and A4's printed `-8.442279e-11`, `2.8e-16` (bar `7.1e-12`) | `h (1 + 1e-6)`: `1.09e-10` |
| G-BAND | every packet's 296 band steps unambiguous, least overlap `0.99990` | the other eigenvector at `j = 1`: `0.0092` |
| G-WHOLE | unread weight at most `8.3e-15` (bar `1e-12`) | window 72: `3.7e-4` |
| G-FREE | the kernel's free `w_t` against the momentum reference: at most `2e-6` of `n^2 eps t` | plane one cell on: `1.4e7` to `4.4e7` bars |
| G-EDGE | weight within 8 cells of the ends at most `2.8e-27` (bar `1e-24`; the first orbit's with member's left end exempt by the light cone: its flipped share reaches it, `0.104` at `ln 2`) | centre at cell 304: `5.5e-2` |
| G-TRACE | `|Tr - 1|` at most `2e-6` of `n^2 eps t` (the comoving member at `h = 0`) | largest diagonal entry `x (1 + 1e-6)`: 17 bars |

**The read, twice.** Both reads made in order; the host's 22 lines and the twenty digests (each series' `w_t` bytes and
final RHO) byte-equal, sha256 of the host's lines `eae95679021b69e7...` in both. Amendment 1: the driver first compared the
log files whole and they differ in the scheduler's own job lines; the comparison of the host's lines was made again after
the amendment.

## What stopped NU-PASS-1, with its numbers

On the 32-cell ring the third orbit's with packet gives the trailing maxima NU-PASS-1 printed (`t = 45, 56, 71`, `0.882,
0.337, 0.107` of the peak). The same packet's continuous Gaussian on a 512-cell line gives one maximum (`4.79e-2` at
`t = 39`) and nothing above a thousandth of the peak after it. The train was the packet meeting its own periodic images:
it spreads from about 40 cells to about 250 over 160 frames across speeds `-0.707` to `+0.707`. Lane R's box holds
`L <= 32`; lane L holds 320 cells (`n = 1280`, `26.2 MB` a density, `0.17 s` a frame on one processor thread).

## What the neutrino row holds

The walk, read once along the middle axis at the read's derived width, takes more from the third orbit's member moving
with the read in one pass (`Q` `0.2581` against `0.2156`; the weight taken `0.3560` against `0.1675`), and the pass carries
the dose law `1 / g` to `0.7 %` at the record's strength. The rule's assignment (`w = 1`, the third at `22.392` times the
lightest, `50.17` meV, the gap ratio `33.361`) is the one the single pass gives. Per frame of contact the take goes the other
way at both strengths.

**The one sentence to rule:** the rule's mass follows the take of one pass (the member moving with the read; P3-W, P3-R
DOSE-WITH), as the reading fixed before NU-DOSE-1 and this stake has it, and not the take per frame of contact (P3N-W,
P3N-R AGAINST).

Proposed campaign line (118): "NU-PASS-2 on lane L (the open line, certified bit for bit with its referee): one pass at the
derived width takes more from the third orbit's member moving with the read (`0.2581` against `0.2156` reads; weight
`0.3560` against `0.1675`), and at the record's strength (`4.545e-3` against `1.273e-3`); the dose law `1 / g` carried to
`0.7 %`; per frame of contact the against member's take is the larger (`0.220` against `0.663` at `ln 2`). Branch
`unify/nu-pass2`."

## Prior art

`PRIOR_ART.md` on main: reads at intervals and detectors at constant velocity (Facchi and Pascazio, quant-ph/0101044,
quant-ph/0106026; arXiv:2502.20328, arXiv:2508.20993, search summaries on the record); the product of survival weights
under repeated reads, Misra and Sudarshan, J. Math. Phys. 18, 756 (1977), row C65, which the comoving member of P1 shows
at `ln 2`. Searched in generic terms for this note (search excerpts only, no paper opened):
- Meidan, Barkai and Kessler, "Running measurement protocol for the quantum first-detection problem", J. Phys. A (2019),
  arXiv:1903.05907: a detector that moves before each detection attempt on a quantum walk, mapped to a stationary detector
  with a modified evolution; the motion selects a range of group velocities and changes the Zeno effect. **Close relative,
  credited**: a moving local read on a walk whose effect depends on the walker's velocity relative to it. Ours reads the
  dose of one pass against `1 / g` and which CPT partner takes more.
- Molla and Goswami, "Quantum walker in presence of a moving detector", arXiv:2211.01942: a hopping detector on a
  discrete-time walk. Close relative.
- "Quantum walk on a line with absorbing boundaries", arXiv:2508.13318: a two-state discrete-time walk on a finite line
  with absorbing ends. The open line's ends are of this kind; lane L's reads never meet them (G-EDGE).
- "First detected arrival of a quantum walker on an infinite line", arXiv:1706.05168. Close relative of the single pass.
The dwell law `1 / (1 - v)` of a pattern under a read at light's speed was not found stated in these excerpts; no claim
of novelty is made before those papers are opened.
