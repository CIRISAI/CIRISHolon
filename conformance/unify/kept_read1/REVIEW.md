# KEPT-READ-1: the stake's adversarial review (one fresh reviewer, 2026-12-15), on 4c4e902e

No blocker. The kept-reader form checked: with `A^2 = P_on`, `exp(-i theta A (x) sigma_x) = P_off (x) 1 + cos theta P_on
(x) 1 - i sin theta A (x) sigma_x`, so `V_+- = K0 -+ i K1`; the frames do not act on the reader, the beat is
`sum_s W_s (x) |s><s|`, and the trace gives `(1/2) sum_s W_s rho W_s^dag` exactly. The fresh identity holds (cross terms
cancel). `2p = sin^2 theta`, `h = -ln cos^2 theta = 0.0693365` (amendment 8's `h_T`), `lambda = 0.1339746`. Window
constant `1.930086` reproduced. No take computed at a staked point.

Findings, each fixed in the frozen text:
- MAJOR: "one bit whole at the beat" over-claims; whole only for amplitude read three times with one sign; `W_+-` is not
  `e^(-+3 i theta S)`. MINOR: `turn_step` holds for a fixed eigenvalue.
- MAJOR: no CPT gate on the beat (not a palindrome; `k1 -> -k1` also turns `v2`): the pair is matched by band; the CPT
  distance printed.
- MAJOR: G-FORK's plant tested G-TURN; now a changed byte of `sxr_read`.
- MAJOR: G-FRESH's tolerance ambiguous and the replay of amendment 8 through the turn path underived: now one step on one
  input within `10 n eps`, and a separate byte replay through `sxr_read` (G-REPLAY-A8), `T = 512`, window 64 to 512.
- MAJOR: missing gates for the series order (G-SERIES, plant frames 1 and 2 swapped), the plane's place (G-PLACE), the
  mixture's place (G-MIX, plant the reader kept across two beats).
- MAJOR: WITH by `k1` is the member moving against the read on the beat; branches renamed PLUS / MINUS by `k1`, with no
  claim that the dose run's sign survives.
- MINOR: the bar's count now `6 n eps` a beat a branch plus the mixture; NOT-READ no longer repeats G-RANGE; G-BEAT's plant
  reads `-1` against `-0.957107`; G-TURN plants `sign -> -sign` and mixture weights `1, 0`; `c`, `s` passed as f64 and the
  average written `0.5 * (a + b)`.
