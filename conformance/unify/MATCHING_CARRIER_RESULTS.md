# MATCHING-CARRIER results: the gauge carrier's own loop is not defined on the walk; under the two forms the record holds, `Delta = -4/pi = -1.2732` or `-56/(3 pi) = -5.9418`, and with either `alpha_em` sets no partner scale

Object, form and gates committed alone first (`MATCHING_CARRIER_OBJECT.md`, `4ec26f94`); host
`partner_scale/matching_constant.mjs` and runs `matching_carrier_runs/` (`1b779fab`); the scale on the engine
(`examples/matching_scale.rs`, through the scheduler, target `/home/emoore/CIRISHolon/.claude/target-higgs`).

## The finding

- **The debt, one sentence:** the record does not define the gauge carrier's own loop on the walk (its self-coupling and
  its static response), and the matching constant's number is that definition.
- **The record's two forms as the carrier's**, on the origin cone with the ball regulator and a zone remainder common to
  every field (regime), for SO(10) (`C_A = 8`):

| candidate | `kappa_f - kappa_V` | `kappa_s - kappa_V` | `Delta(1/alpha_U)` at `M*` | `1/alpha_U^DR(M*)` |
|---|---|---|---|---|
| (a) the word's form | `-9/22` | `1/11` | **`-4/pi = -1.27324`** | `23.8595` |
| (b) the selectron's form | `-31/22` | `-10/11` | **`-56/(3 pi) = -5.94178`** | `19.1910` |

  Error: the gates' `1e-8` on `c^ball` carry `|d Delta / d c| <= (4/pi)(11/3 + 1)` to `6e-8`; the regime's own edge is the
  common zone remainder.
- **The partner scale `alpha_em` asks** (the engine's run, `matching_carrier_runs/SCALE.txt`): at `Delta = 0` the run
  reproduces the record exactly (HALF-1 `7.9662127327235203e2` GeV; SPLIT-SPECTRUM-1 `690.4957290111222` GeV). At
  `Delta = -4/pi`: **no root** on `[300, 5000]` GeV at one common scale, and **no root** on SPLIT-1's grid (69 Ok, 28
  Err). At `Delta = -56/(3 pi)`: **no root** on either (60 Ok, 37 Err).

## The constants, each from its source or the gate

- `c_f^ball = ln 2`, `c_s^ball = 1 + ln 2` (G-BALL, `1e-8`); tails `(1/4)(1 - c^2)` and `(1/4)(1 - 2 c^2)` (G-TAIL), so the
  dimensional regulator moves them by `-1/6` and `-2/3`; with the source's fermion `c_f^DR = 5/6` (the static potential's
  `a_1`, Eq. (2.13) of arXiv:2011.06437; arXiv:0809.1927) the common part is `1 - ln 2`, and the scalar comes out
  `c_s^DR = 4/3` (G-SOURCE): the spin difference in DR-bar, `1/2`, half the ball's `1`.
- The gauge carrier in DR-bar: `31/66` in MS-bar (the same `a_1`), `14/33` in DR-bar by Martin and Vaughn, hep-ph/9308222,
  Eq. (2.4) (`1/alpha_MS = 1/alpha_DR + C_A/(12 pi)`).
- `kappa_s - kappa_f = 1/2` holds at every candidate; then `Delta = (4/pi)[(11/3)(kappa_f - kappa_V) + 1/2]`, and the whole
  number rests on the carrier's own constant against the fermion's.

## Owed

The gauge carrier's own loop on the walk, defined and run: its static electric constant on the origin cone (campaigns 136,
130). Gates and plants: `RUN.txt`, `PLANT_P-BALL.txt`, `PLANT_P-TAIL.txt`, `PLANT_P-SOURCE.txt` (each convicts).

## Prior art

DR-bar against MS-bar: Martin and Vaughn, hep-ph/9308222 (credited, the method). The static potential's one-loop constant:
as printed in Assi and Kniehl, arXiv:2011.06437, and Smirnov, Smirnov and Steinhauser, arXiv:0809.1927 (credited). The
constant between a lattice coupling and MS-bar as a sum over fields of finite parts: the standard lattice matching
(searched in generic terms; the Lambda-parameter ratios of lattice gauge theory are its convergent relative, not opened).
