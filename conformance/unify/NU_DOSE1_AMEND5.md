# NU-DOSE-1 amendment 5 (2026-12-15): the window's upper edge

Committed alone, after `NU_DOSE1_RESULTS_A4.md` and before any read below. Instrument as on main
(`conformance/unify/nu_dose1_run/`: `nudose1.mjs` at `HOST_SHA256 ca061107...`, `kernel/fork.wasm` from
`kernel/e0_blockm.wat`, certified `6e83934a...`); a new host stage is added after this amendment freezes, and nothing
else in the host changes.

**What was seen.** All of `NU_DOSE1_RESULTS_A4.md`. Its table, `Delta_3 = G_against - G_with` and `Delta_1`:

| `h` | `lambda` | `Delta_3` | `Delta_1` |
|---|---|---|---|
| `3.906250e-3` (the record's) | `0.0077973` | `-8.442279e-11` | `+4.186681e-5` |
| `3.582047e-3` | `0.0071513` | `-4.857732e-11` | `+3.605905e-5` |
| `3.284752e-3` | `0.0065587` | `-2.377619e-11` | `+3.099906e-5` |
| `3.012131e-3` | `0.0060152` | `-6.981595e-12` | `+2.660297e-5` |
| `2.762136e-3` | `0.0055166` | `+4.052087e-12` | `+2.279365e-5` |
| `2.532890e-3` | `0.0050594` | `+1.097925e-11` | `+1.950074e-5` |
| `2.322670e-3` | `0.0046399` | `+1.501369e-11` | `+1.666058e-5` |
| `2.129898e-3` | `0.0042553` | `+1.704165e-11` | `+1.421596e-5` |
| `1.953125e-3` | `0.0039024` | `+1.770637e-11` | `+1.211578e-5` |
| `0.640986` (`lambda*`) | `0.946455` | `+1.027813e-5` | `+3.417493e-5` |
| `0.693147` (`ln 2`) | `1` | `+1.178176e-5` | `+2.600795e-5` |

The lower edge of the window where the member moving with the read is taken: `lambda = 0.0056998` (`h = 2.853946e-3`), by
linear interpolation. From `NU_DOSE1_RESULTS.md`: `Delta_3 = +8.957e-12` at `h/4`. From `WEAK_READ_NOTE.md` (this branch):
the corners' rule applied to the phase of one pass (`NuWeakRead.pass_rows`) carries no strength and gives the member
against the read at every strength; it agrees with the kernel's sign at 8 of these 12 reads and differs at the four inside
the window. No read at any `h` above `2/512` other than `lambda*` and `ln 2`.

**The point bar (as M3-ONE, amendment 4).** At each strength `h` read here: `z_G(h) = 1.9243 n eps / F_min(h)`, `n = 64`,
`eps = 2^-52`, `F_min(h)` the smaller of the two third-orbit members' least `F` over frames 64 to 512. A point is refused if
`F_min(h) < 0.25`. A point is WITH if `Delta_3 < -2 z_G(h)`, AGAINST if `Delta_3 > 2 z_G(h)`, TIE otherwise. `Delta_1`
(C1, the control) is printed beside every point with `2 z_G(h)`.

**Stage one, the ladder.** `h_k = (2/512) 2^k`, `k = 0 .. 7` (`3.90625e-3` to `0.5`; `k = 0` is the record's `h`). Before
the ladder, the replay gate: `Delta_3` at `h` and at `h/2` equal `-8.442279e-11` and `+1.770637e-11` to the seven figures
printed (the amendment-4 gate, `5e-17`); a difference stops the reads. `k* =` the least `k` in `1 .. 7` whose point is AGAINST.

**Stage two, the octave.** If `k*` exists: nine points `h_(k*-1) 2^(j/8)`, `j = 0 .. 8`, the geometric rule amendment 4 used
between `h/2` and `h`. The points `j = 0` and `j = 8` are stage one's `h_(k*-1)` and `h_(k*)` and must equal stage one's
`Delta_3` bit for bit (a replay; a difference stops). The edge: scanning `j` upward, the last pair of neighbours with
`Delta_3 <= 0` then `Delta_3 > 0`, and the strength by linear interpolation in `h` between them (as amendment 4); if no
such pair lies inside the octave, the octave's own endpoints are the pair.

**The line (exactly one branch fires).**
- **EDGE:** `k*` exists, stage two is read, no point refused. Reported: the octave `[h_(k*-1), h_(k*)]`, the two bracketing
  points with their `Delta_3`, bars and classes, and the interpolated `h` and `lambda = 2 (1 - e^-h)`.
- **NO-EDGE-BELOW-HALF:** no point of `k = 1 .. 7` is AGAINST and no point refused: the seven values printed; the edge lies
  above `h = 0.5` (`lambda = 0.78694`), below `lambda* = 0.946455` (`h = 0.640986`).
- **NOT-READ:** a gate red, a replay differing, or a point refused (`F_min < 0.25`).

**Gates first.** The stake's seven gates (G-FORK, G-REPLAY, G-REF, G-CPT, G-MODE, G-RANGE, G-ZERO) rerun in order, each a
scheduler job, each green with its plant convicted; a red gate stops the run (NOT-READ). Each stage of the reads is one
scheduler job.

**Forecast (counts zero).** None.

Nothing else changes.
