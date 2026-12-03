# NODES-READ-1 results: the read leaves one momentum alone

Stake `NODES_READ1_STAKE.md`, frozen before the run. Run `NODES_READ1_RUN.txt`
(`cargo run --release -p holon-closure --example nodes_read1`). Campaign 100. Branch **B5**: all hold.

| | staked | measured |
|---|---|---|
| G0 | 36 nodes found twice; closed form against the explicit map | 36 and 36, same set; `4.4e-16` |
| N1 | `G = 0` at the origin only; smallest other `3.5` at six nodes | 1 node; `3.500000000` at 6 |
| N2 | `Gamma = 0` at the origin, standing and at ten times `delta` | `0` and `0` |
| N3 | smallest `Gamma` of the 35 over the origin's neighbourhood above `700` | `3705.7` |
| N3b | the same at ten times `delta`, above `7` | `36.64` |
| N4 | `Gamma(0.1)/Gamma(0.05)` in `[15, 17]` in three directions | `15.977`, `16.002`, `16.010` |
| N5 | spread over the three directions below `2.1e-3` | `6.9e-4` |
| P1 | `g = sin^2` leaves the eight corners | 8 unturned; convicted |
| P2 | a read along `z` damps nothing | `Gamma = 0` everywhere; convicted |

## What it shows

In the read model the beat turns a mode's flavour vector by `delta G(k)` per beat, and
`G(k) = sum_a [4 (1 - cos k_a) + (1 - cos 2 k_a)]` has one zero in the whole zone, at `k = 0`.
There the read leaves the flavour vector untouched at every read strength. At each of the other 35
nodes of beat P the flavour coherence `|f|^2` decays at `1.25 h` per beat: half-lives `141.8` to
`142.0` beats, `Gamma T = 2.5` over the history. Near the origin `Gamma` goes as `|q|^4` and is the
same in every direction to `6.9e-4`, so over the history a mode keeps its flavour for `|q|` below
about `0.3`.

The origin is the node with speeds `(1, 1, 1)`. The read model's turn marks it out from the other
35 by flavour; a turned mode stays in the model's sum with its flavour vector decayed.

## Scope

The result holds for `g = 1 - cos` and for any `g >= 0` whose only zero is at `0 mod 2 pi`. The
records state that law and do not derive it; `g = sin^2` leaves eight. `G` has the form of Wilson's
term for lattice fermions.

## Open

- Derive the turning law `g` from the walk (campaign 100b).
- LORENTZ-3: the loop on the beat, forward and reversed.
