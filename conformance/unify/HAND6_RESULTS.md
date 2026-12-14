# HAND-6 results: light's price at zero momentum at the walk's strength

**Outcome at `λ = 1`: LIGHT-SLOWER.** Light's one-loop deficit at zero momentum is
`delta_gamma(1) = 0.034147230`, the electron's is `delta_f(1) = 0.0213699295377`, and
`d = delta_gamma(1) - delta_f(1) = +0.0127773`, which is 639 times the bar `b = 2e-5`. Light's error from its own grids
is `N_gamma(1) = 4.1e-9`; the electron's is `e_f(1) = 1.07e-14`.

**The ladder: IN THE WINDOW (1).** `d` is negative at `0.82`, `0.86` and `0.90` and positive at `0.95` and `1`, every
strength resolved: light and the electron have one one-loop price at `λ* = 0.946455`, by linear interpolation between
`0.90` and `0.95`, in the window `(0.79448, 1]` next to the walk's own strength.

The stake is `HAND6_STAKE.md` (frozen at 5a26dd60), with amendments 1 to 4, each committed alone before the run it
governs: `HAND6_AMEND1.md` (G-Z1's bar on the mode's scale), `HAND6_AMEND2.md` (P-Z5a replaced by P-Z5c; G-Z5's
forecast), `HAND6_AMEND3.md` (outcome 1 reads HAND-5's electron under its amendment), `HAND6_AMEND4.md` (light's read is
its axis mean; G-Z6 reports the axes), `HAND6_AMEND5.md` (the ladder read against the electron's axis means at its
strengths). Records are in `hand6_runs/`.

## The read

The read takes the walk's four-band carrier at `λ = 1` and integrates, over the whole zone, the coefficient of `q^2` in
the static response of the scalar and the link (`S`, stake section 2), with the origin's sphere in its own ball and the
continuum cone's constant `C_O = -1/(40 π^2)` added. On the card, five lines, pass 1 (`READ_L1_pass1.txt`):

| line | layout | points | kernel calls |
|---|---|---|---|
| the read | `N = 288`, ball `48, 48, 96` | 24,330,240 | 1,265,172,480 |
| `N'` | exterior `N = 256` | 16,777,216 | 872,415,232 |
| `N''` | exterior `N = 224` | 11,239,424 | 584,450,048 |
| the ball at 3/4 | ball `36, 36, 72` | 186,624 | 9,704,448 |
| the step halved | `N = 256` and ball, `h / 2` | 17,219,584 | 895,418,368 |

| quantity | value |
|---|---|
| `delta_plus` | `3.414723001e-2` |
| `delta_minus` | `3.414723001e-2` |
| `delta_gamma(1)` | `3.414723001e-2` |
| `N_gamma(1)` | `4.146e-9` |
| `d` | `+1.277730047e-2` |

## The three axes (G-Z6, reported under amendment 4)

| polarisation | `j = 0` | `j = 1` | `j = 2` | spread |
|---|---|---|---|---|
| `delta_plus,j` | `4.428128521e-2` | `2.241019852e-2` | `3.575020630e-2` | `2.187e-2` |
| `delta_minus,j` | `2.912501337e-2` | `4.732971299e-2` | `2.598696368e-2` | `2.134e-2` |

Light's price differs on the three axes at `λ = 1` by `2.19e-2`, 64 % of its mean. The electron's three axes differ by
`7.12e-4` (HAND-5, `0.0214118824`, `0.0209930265`, `0.0217048797`), and HAND-5's addendum 1 (6aaa056a) holds that the
electron's three values turn one place when the read's place in the beat moves one frame, to `2.4e-13`. The two
polarisations' means agree to ten digits, so the axes' spread is within each polarisation and not between them.

## Gates and plants

| gate | result | plant | result |
|---|---|---|---|
| G-ZT, the twin | driver on 1 and 2 threads, twin and device equal in every bit | P-ZT | caught |
| G-Z0, gaps and strips | green at the five strengths: `g = 0.11104`, `δ = 0.06864` at `λ = 1` | P-Z0, P-Z0b | NOT READ at the closing (`2.4e-6`); ridge bound `0.1031` |
| G-Z1, `S` against the jet | `1.35e-8` of the mode's scale (amendment 1) | P-Z1, P-Z1b, P-Z1c | `2.97e-4`, `4.7e-2` to `7.0e-2`, `1.0e-6` |
| G-Z2 (i), the origin's form | `8.1e-9` against `1e-6`; fall `3.997` | P-Z2a | `6.8e-3`, fall `0.137` |
| G-Z2 (ii), the inner limit | `0.77` to `0.80` of `2 q^2` | P-Z2d | `4.2e6` of `2 q^2` |
| G-Z2 (iii), longitudinal | `6.5e-12` against `2e-6` | P-Z2b | `3.377e-3` |
| G-Z2 (iv), the constants | `C_O` to `1.5e-12`, `C_long` to `2.3e-13` | P-Z2c | `5.07e-3` |
| G-Z3, resolution | `N_gamma = 4.1e-9` against `6.7e-6` | P-Z3 | `|ΔD0| = 4.31e-3` at `N' = 32` |
| G-Z4, the record at `λ = 0` | node means to `6.6e-7`; sums `-1.845477` | P-Z4 | `-3.690953` |
| G-Z5, massless | `3.3e-16` against `6.7e-7` | P-Z5b, P-Z5c | `9.3e-2`; `3.301e-4` |
| G-Z6, the axes | reported (amendment 4) | P-Z6 | `delta_plus,0` moved `1e-4` |
| G-Z7, the reversed carrier | `1.07e-11` on `N = 64` | P-Z7 | `7.48e-2` |
| G-Z8 (i), the gap on the read's points | `≥ 0.99 g` at every strength | P-Z0's clause | `0.00439` |
| G-Z8 (ii), the gapped nodes | fall `≥ 607` | P-Z8 | fall `0.870` |
| outcome 2, the origin's logarithm | `1.3e-11` against `6.7e-6`: does not fire | P-Z9 | fires (`μ_O = 8.44e-3`, `0.0717`) |

**The replay.** Pass 2 made the five lines again in order on the device; each equals pass 1 in every field but the
thread count and the seconds (`hand6_runs/READ_L1_pass2.txt`).

## The ladder (`hand6_runs/READ_LADDER.txt`, amendment 5)

One pass at each strength on its own layout; every gate of the read's layout green at each (G-Z2 (iii) at most
`9.2e-10`, G-Z5 at most `3.0e-10`, outcome 2's test at most `1.2e-11`).

| `λ` | `N` | `delta_gamma` | `N_gamma` | axes' spread (plus, minus) | `delta_f` | `d` | sign |
|---|---|---|---|---|---|---|---|
| `0.82` | 160 | `-5.803916924e-2` | `2.9e-7` | `4.42e-3`, `2.13e-2` | `0.022291809484` | `-8.0331e-2` | `-` |
| `0.86` | 128 | `-1.396986796e-2` | `2.5e-6` | `3.58e-3`, `1.62e-2` | `0.022116210827` | `-3.6086e-2` | `-` |
| `0.90` | 160 | `6.614754691e-3` | `1.1e-7` | `8.17e-3`, `1.14e-2` | `0.021923451550` | `-1.5309e-2` | `-` |
| `0.95` | 160 | `2.282753457e-2` | `2.4e-7` | `1.49e-2`, `1.48e-2` | `0.021659187058` | `+1.1683e-3` | `+` |
| `1` | 288 | `3.414723001e-2` | `4.1e-9` | `2.19e-2`, `2.13e-2` | `0.021369929538` | `+1.27773e-2` | `+` |

`e_f = 1.07e-14` at each strength. The sequence from the closing is `-` (section 5), `-`, `-`, `-`, `+`, `+`: one sign
change, between `0.90` and `0.95`. Light's price rises through the window from `-0.058` to `+0.034` while the
electron's falls gently from `0.0223` to `0.0214`; they cross at `λ* = 0.946455`. The electron's axes spread `6.4e-4`
to `7.1e-4` across the ladder; light's `3.6e-3` to `2.2e-2`.

## Departures from the stake

1. **The twin sits in `holon-kernel-ref`** (`examples/hand6_drive_ref.rs`), not `holon-unify`, because `holon-unify`
   does not depend on the kernel's referee. It is the same text of the driver's functions on the same point
   (`hand5::eval5`); G-ZT compares every bit, so no bit depends on where the file sits.
2. **Two threads, not four,** on the host and in G-ZT (the machine's rule). Each unit's sums are formed in one order
   whatever the thread count, and G-ZT shows the line on 1 and 2 threads equal in every bit; no bar uses the thread
   count.
3. **G-Z2 (iv)'s ball in bipolar coordinates.** The ball `|u| < U` is integrated shell by shell in `|u|`, each shell's
   angular integral exact in bipolar coordinates about the shift's axis, where the stake names "spherical, the angular
   rule first". It is the same integral over the same ball; the steps fall by `4.001` and the extrapolation meets
   `C_O` to `1.5e-12` and `C_long` to `2.3e-13` against the bar `1e-9`, which does not move.
4. **The step-halved line recomputes all 52 calls a point** rather than reusing `S(h/2)` with 24 new calls: about
   `4.7e8` more calls than the stake's count. The values reused in the stake's plan are the same values recomputed, so
   no bit of `D0(h/2)` changes, and G-Z3's bar is unchanged.

## What is owed beside it

- The zero `λ*` located finer than the ladder's linear interpolation, by reads between `0.90` and `0.95`.
- The three axes on light's side read against the read's place in the beat, as HAND-5's addendum 1 does for the
  electron.
