# NU-PASS-1 results: G-ONE-PASS red on the third orbit's with member; no staked read taken

Stake `NU_PASS1_STAKE.md`, frozen 756602de; amendment 1 (26458159), committed alone before the rerun. Host
`nu_pass1_run/pass1.mjs` (9ca0a5c5), driver `nu_pass1_run/run.sh`, logs in `nu_pass1_run/logs/`; kernel lane R's certified
`6e83934a...` and NU-DOSE-1's fork `3920bcb8...`; on the processor through the scheduler.

## The finding

**The run stops at G-ONE-PASS.** On lane R's largest box, `L = 32` (lane R holds `L <= 32`), the third orbit's with packet
is not held to one crossing at a tenth of its peak. Its free plane weight over the pass (`T1 = 76` frames) peaks at `t = 38`
(`4.89e-2`), where the plane crosses the centre (`16 / (1 - 3^(-1/2)) = 37.9`). Behind the peak the packet's spread of
speeds (`0.49` to `0.67` over its momenta) leaves a trailing train, local maxima at `t = 45`, `56`, `71` of `0.88`, `0.34`,
`0.11` of the peak, and at the window's end the plane meets the far tail again at `5.47e-3`, `0.112` of the peak. The gate
counts four maxima above a tenth; the plant (the window at `1.75 T1`) is convicted with seven. The other three packets pass
with one maximum each (first against, third against, rest). No line was read.

## Gates

| gate | read | plant |
|---|---|---|
| G-CERT | NU-DOSE-1's seven gates and G-REF, G-MODE at `L = 32`: green | each convicted |
| G-FREE | kernel `w_t` equal to the host's free `w_t` within `0.0000` of `n^2 eps t`, every frame of all five series | plane one cell on: `8.0e7` to `4.3e9` bars |
| G-ONE-PASS | **red**: third with, 4 maxima above a tenth (one each for the other three) | window `1.75 T1`: 7 maxima, convicted |
| G-BAND, G-TRACE | not reached | |

## What it gives, and what is owed

The single pass of the third orbit's with member does not fit one relative lap of a 32-cell line at the stake's packet: the
dispersion over the 76 frames a pass takes spreads it from about 2 cells to about 7, and its tail wraps. The read owes a line
longer than lane R's 32 cells (a certified line lane with the moving read, which the record does not hold: SPEC_S1X binds
lanes M and R only, and the LINE tier reads `Read.lean`'s law about one line), or a packet whose spread is set before any
gate series is seen. The stake's own statement stands: the take of one pass is forced by dwell at first order, so the
record's dose law gives the third orbit's with member `2 + sqrt 3 = 3.732` times the dose of the member against it.

## Prior art

As in `NU_DOSE1_RESULTS.md`. No source on the single-pass dose of a moving detector was searched for this note, because no
line was read.
