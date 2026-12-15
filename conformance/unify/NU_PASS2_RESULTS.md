# NU-PASS-2 results: one pass of the moving read carries the dose law 1 / g on the walk; each member's dose against its dwell

Stake `NU_PASS2_STAKE.md`, frozen 2adec247 (review `nu_pass2_prefreeze/REVIEW.md`, ten findings applied in one pass);
amendment 1 (d99b9958), committed alone before the comparison was made again; amendment 2 (a8cfadbd), the research lead's
correction: the single pass reads the dose law, not the member (the record defines the rule's mass per pass and leaves the
choice of member open, `NuPass.lean`, `NU_PASS_DEF_NOTE.md`). Instrument: lane L, the open line
(`engine/kernel/SPEC_OPENL.md`, contract 29ba80f7; certified in `engine/kernel/OPENL_RESULTS.md`, 12b99da0), module sha256
`df62b7af84ad0371...`, referee `holon-kernel-ref::openl`. Host `nu_pass2_run/pass2.mjs`, driver `run.sh`, comparison
`compare.sh` (digests in `nu_pass2_run/HOST_SHA256`); logs `nu_pass2_run/logs/`. On the processor through the scheduler.

## The smallest piece first

A read sweeps along a line at light's speed, one cell a frame. A pattern moving the same way at `v` stays under it for
`1 / (1 - v)` frames; one moving the other way for `1 / (1 + v)`. On lane R's 32-cell ring NU-PASS-1 could not hold one
sweep: the pattern spread round the ring and met itself. Lane L is a line of 320 cells with open ends, so the read meets
every part of the pattern once.

## The finding

**One pass carries the record's dose law, `1 / g`, on the walk.** The record's rule is `ruleMass v = (2 dwell v)^2` with
`dwell v = 1 / (1 - v)`, the frames one pass spends on a pattern moving at `v` (`NuPass.rule_is_dwell_sq`). For the third
orbit the dwells are `(3 + sqrt 3)/2 = 2.36603` (the member with the read) and `(3 - sqrt 3)/2 = 0.63397` (against), ratio
`2 + sqrt 3 = 3.73205` (`NuPass.dwell_ratio`). Lane L reads them, as frames of contact per unit weight (the plane weight
summed over the pass, counted on both half-cell sublattices):

| | with the read | against the read | ratio |
|---|---|---|---|
| the record's dwell (plane wave, `v = +- 3^(-1/2)`) | `2.36603` | `0.63397` | `3.73205` |
| the packet's dwell `<1 / (1 - v)>` over its momenta | `2.34928` | `0.65072` | `3.61030` |
| the walk, free (`h = 0`), `2 sum_t w_t` | `2.34928` | `0.65072` | `3.61030` |
| the walk, read at the record's strength, `2 Q / 2p` (`h = 2/512`) | `2.33179` | `0.65315` | `3.57004` |

The free walk gives the packet's dwell to nine figures (`1.174641351`, `0.325358649` before the factor 2). The packet's
speeds spread from `-0.707` to `+0.707` about `+- 0.577`, so its mean dwell sits `0.7 %` under the with member's
`(3 + sqrt 3)/2` and `2.6 %` over the against member's `(3 - sqrt 3)/2`: each is `<1 / (1 - v)>`, the law taken
component by component, and the plane-wave dwells are its limit of no spread. With the read on at the record's strength
the dose follows the dwell to `0.74 %` and `0.37 %` (DL: G-LAW, `N / 2p - 1` = `-0.0074`, `+0.0037`, rest `0.0000`, scale
`0.01833`). On the periodic block the first-order take had no `1 / g` (NU-DOSE-1, line D, FLAT); on the open line it is the
whole of it.

**At the derived width the strong read saturates on the long dwell.** At `h = ln 2` (`2p = 1/2`) the expected reads in one
pass are `0.25814` (with) and `0.21561` (against), ratio `1.197` against the dwell ratio `3.61`; the weight taken is
`0.35602` and `0.16754`. Per frame of contact (`N = Q / D`) the read takes `0.21976` from the member with it and `0.66268`
from the member against it (`N / 2p = 0.440` and `1.325`); at the record's strength `3.8696e-3` and `3.9132e-3`. These are
the doses each member takes; no line selects the member of the third orbit that is the light state (amendment 2), which
stays owed (campaign 118).

## Every line

| line | branch fired | numbers |
|---|---|---|
| P3-W, dose of one pass, third, `ln 2` | **DOSE-WITH** (as forecast, met) | `0.258141` vs `0.215608`; `+4.253e-2`, bar `5.85e-9` |
| P3W-W, weight taken, third, `ln 2` | **WITH** (as forecast, met) | `0.356023` vs `0.167539`; `+0.18848`, bar `2.10e-7` |
| P3N-W, per frame of contact, third, `ln 2` | **AGAINST** | `0.219762` vs `0.662678`; `-0.44292`, bar `1.15e-8` |
| P3-R, dose of one pass, third, `2/512` (check) | **DOSE-WITH** (met) | `4.54538e-3` vs `1.27320e-3`; `+3.272e-3`, bar `4.56e-11` |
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

The single-pass dose law `1 / g`, owed by campaign 118, is read on the walk: one pass of the moving read gives each member of
the third orbit a dose equal to its dwell, the packet's `2.34928` and `0.65072` against the record's `(3 + sqrt 3)/2` and
`(3 - sqrt 3)/2` in the limit of no spread, ratio `3.610` against `2 + sqrt 3`, and the read at the record's strength keeps
it to `0.74 %`. So the rule's form `ruleMass v = (2 dwell v)^2` stands on the walk's own single pass: both members of the
third orbit dose as the rule writes them (`12 + 6 sqrt 3` and `12 - 6 sqrt 3`, `NuPass.both_members_massive`). Owed
(campaign 118): what selects one member of the third orbit as the light state.

Proposed campaign line (118): "NU-PASS-2 on lane L (the open line, certified bit for bit with its referee): one pass carries
the dose law `1 / g` on the walk. The third orbit's doses equal their dwells, `2.34928` and `0.65072` for the packet
(`(3 +- sqrt 3)/2` in the limit of no spread), ratio `3.610` against `2 + sqrt 3`; read at the record's strength, `2.3318`
and `0.6532` (DL G-LAW, within `0.74 %`). At the derived width the reads per pass are `0.2581` and `0.2156`. The member is
not selected (owed). Branch `unify/nu-pass2`."

## Prior art

`PRIOR_ART.md` on main: reads at intervals and detectors at constant velocity (Facchi and Pascazio, quant-ph/0101044,
quant-ph/0106026; arXiv:2502.20328, arXiv:2508.20993, search summaries on the record); the product of survival weights
under repeated reads, Misra and Sudarshan, J. Math. Phys. 18, 756 (1977), row C65, which the comoving member of P1 shows
at `ln 2`. Searched in generic terms for this note (search excerpts only, no paper opened):
- Meidan, Barkai and Kessler, "Running measurement protocol for the quantum first-detection problem", J. Phys. A (2019),
  arXiv:1903.05907: a detector that moves before each detection attempt on a quantum walk, mapped to a stationary detector
  with a modified evolution; the motion selects a range of group velocities and changes the Zeno effect. **Close relative,
  credited**: a moving local read on a walk whose effect depends on the walker's velocity relative to it. Ours reads the
  dose of one pass against `1 / g` for both CPT partners of an orbit.
- Molla and Goswami, "Quantum walker in presence of a moving detector", arXiv:2211.01942: a hopping detector on a
  discrete-time walk. Close relative.
- "Quantum walk on a line with absorbing boundaries", arXiv:2508.13318: a two-state discrete-time walk on a finite line
  with absorbing ends. The open line's ends are of this kind; lane L's reads never meet them (G-EDGE).
- "First detected arrival of a quantum walker on an infinite line", arXiv:1706.05168. Close relative of the single pass.
The dwell law `1 / (1 - v)` of a pattern under a read at light's speed was not found stated in these excerpts; no claim
of novelty is made before those papers are opened.
