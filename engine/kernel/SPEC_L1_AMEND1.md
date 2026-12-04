# SPEC_L1, amendment 1: the photon's phase is taken from the product of cosines

Written 2026-12-03 before any change to the fragment, the referee's default or a pin. `SPEC_L1.md`
stands in every other line. This file is the stake and the byte contract of the change.

## 0. Why

`SPEC_L1.md` §0 says that at the seven points of `{0, pi}^3` with `w = pi` the quantity `1 - q` of §2
step 4 "is a difference of numbers of order one". LORENTZ-1Q measured what that costs
(`conformance/unify/LORENTZ1Q_STAKE.md`, Amendment 4): `q` is a sum of `sin^2` terms, so near those
points `1 - q` moves in steps of `1.1e-16`, the photon's `e^{i w}` moves in steps with it, and the
integrand has levels about `1e-6` apart. An adaptive sum asked for `3e-7` does not finish on them.
The same quantity is a product, `1 - q = cos^2(l_0/2) cos^2(l_1/2) cos^2(l_2/2)`, exactly, and the
product has no cancellation. On LORENTZ-1Q's pieces the two forms differ by at most `8.1e-11`.

## 1. The change (§2 step 4, replaced)

4. Photon: one `l1_sincos(0.5 * l_a)` for each axis gives `h_a = sin(l_a / 2)` and `c_a = cos(l_a / 2)`;
   `s_a = h_a h_a`;
   `q = s_0 + s_1 + s_2 - (s_0 s_1 + s_0 s_2 + s_1 s_2) + s_0 s_1 s_2`; `q <- min(q, 1)`; `sh = sqrt(q)`;
   `omq = ((1 * (c_0 c_0)) * (c_1 c_1)) * (c_2 c_2)`, in that order;
   `ew = (2 omq - 1, 2 sqrt(q omq))`; `pref = 0.25 / sh`.

`q`, `sh` and `pref` are as before: near `l = 0` the sum is the accurate form of `q` and the product
would be the lossy one. Only `ew` changes. No `l1_sincos` call is added (the cosine was computed and
dropped). The memory stays 497 pages and no export changes.

The referee: `Loop1::phase_product` is `true` by default. `false` keeps `SPEC_L1.md`'s step 4 for
reproducing LORENTZ-1Q's first setting, and `l1piece` takes `L1PIECE_PHASE=sum` for it;
`L1PIECE_PHASE=product` stays accepted. `pinl1` writes the pins with the default.

## 2. Gates

- **LG1 bits**, on the regenerated `pinsl1.json`: every pin from the kernel equals the referee's.
- **LG2, LG3, LG7** as `SPEC_L1.md` §9, same bars. LG3's three record values are staked to hold their
  `1e-6` bars; each moves by less than `1e-9` from its value in `L1_RESULTS.md`, reported.
- **LG4 regime** as §9: 497 pages before and after, no import, every earlier gate green, and every
  earlier tier's pins byte-identical when regenerated (only the `kernel.wasm` line of each
  `pins*.sha256` changes).
- **LG5 speed, staked**: one image at most `1000 ns` per `l1_point`, on a quiet machine.
- **LG8 the phase at the corner, new.** At `l = (pi, pi, pi) - d u` for `d = 1e-3, 1e-4, 1e-5, 1e-6` and
  the four directions `u = (1, 1, 1)`, `(1, 0.5, 0.25)`, `(0.3, 1, 0.7)`, `(0.2, 0.6, 1)`, sixteen
  points, each `l_a` the f64 nearest. The gate forms the exact cosine of the f64 `l_a` itself:
  `x_a = (PI_HI - l_a) + PI_LO` with `PI_HI` the f64 nearest pi and `PI_LO = 1.2246467991473532e-16`
  (the subtraction is exact), `c_a = sin(x_a / 2)`; then the exact `omq = (c_0 c_1 c_2)^2`, `q = 1 - omq`
  (which is 1 to f64 at every one of the sixteen) and `ew.im = 2 sqrt(q omq)`.
  The kernel exports no `ew`, so the gate reads it from the referee (`Loop1::photon(l) -> (q, ew)`, a
  public function added for this gate that runs step 4 alone), and LG1 ties the kernel to the referee
  at the same sixteen points, which are added to the point script (`z = 0.99`, `p = 0`, mode 0, one
  image). Bar, derived: LG2(a) holds each cosine within `4e-16` of the platform's, the platform's within
  half a unit of the true one, so each `c_a` is within `5e-16`; the product of three then errs by at most
  `5e-16 (c_0 c_1 + c_0 c_2 + c_1 c_2)` to first order and `ew.im` by twice that; the multiplies, the
  square root and `q` add at most `1e-15` relative. So
  `|ew.im - exact| <= 1e-15 (c_0 c_1 + c_0 c_2 + c_1 c_2) + 1e-15 exact` at every one of the sixteen.
  With step 4 as `SPEC_L1.md` wrote it the same sixteen are reported against the same bar, and at
  `d = 1e-5` it is staked to fail the bar at one point or more (there `omq` is `1e-34` to `2e-32` against
  the old form's step of `1.1e-16`: the loss this amendment removes).

## 3. Plant

- **LP7** step 4 put back as `SPEC_L1.md` wrote it (`ew = (1 - 2 q, 2 sqrt(q (1 - q)))`) in a copy of the
  fragment. Must turn LG1 red on the sixteen corner points. LP1 to LP6 are rerun and must stay caught.

## 4. Outcomes: exactly one

- **(a) the amendment stands.** LG1, LG2, LG3, LG4, LG7, LG8 pass, LP1 to LP7 are caught, and LG5 is met.
- **(b) it stands, speed owed.** As (a) with LG5 above `1000 ns`: the fragment ships and the speed is a
  further stake.
- **(c) not adopted.** Any other gate fails or a plant is missed: the fragment and pins stay as
  `L1_RESULTS.md` has them and the failing gate is reported.

## 5. What it does not change

LORENTZ-1Q's reading is taken at its first setting with step 4 as `SPEC_L1.md` wrote it, and its
second setting already uses the product through the referee's switch. Neither is rerun.
