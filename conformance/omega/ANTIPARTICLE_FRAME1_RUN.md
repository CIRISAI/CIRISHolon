# ANTIPARTICLE-FRAME-1, the run: the two-sector walk with the read as a reversible step and a bath (campaign 138)

2026-12-07. `engine/crates/holon-baryo/examples/dilated_read.rs`; output `antiparticle_frame1/dilated_read.txt`.

The toy's read damps the Bloch component of the lepton matrix `N` along `m = (x: c2, z: s2)` by `exp(-kappa h)`.
Here it is written as a joint unitary on the system and a fresh bath qubit in `|0>` each frame:
`U = exp(-i theta G)`, `G = (mperp . sigma) x sigma_x`, `mperp = (x: s2, z: -c2)`, `cos 2 theta = exp(-kappa h)`.
`G` is real symmetric and the bath state real, so both are fixed by CPT (`Theta = K`). The lepton's frame is travel then
`U`; **the antilepton's frame is built as `Theta W^{-1} Theta^{-1}` of the lepton's, not assumed.** The toy's washout
and source are the travel, the same in both sectors.

| | result |
|---|---|
| `Theta U^{-1} Theta^{-1}` against `U`, every frame, all 18 cases | `0` exactly: the antilepton reads with the same `U`, before the travel |
| net per decay, dilated walk against the toy's (lepton ER, antilepton RE), three banked points `(K, p, kappa)` = `(10, 0.5, 1)`, `(30, 0.3, 3)`, `(100, 0.15, 0.5)`, frames per Hubble time 16 to 512 | worst relative difference `1.6e-9` (rounding of `cos 2 theta` at small `kappa h`) |
| plant: `G` given a T-odd part of size `0.3` (`sigma_y`) | the identity fails by `0.10` to `0.41`; the net moves by up to `11 %` (at `p = 0.15`), not at all at `p = 0.5` |

**What it shows.** The toy's sector assignment, leptons travel-then-read and antileptons read-then-travel with the
same read, is what CPT gives when the read is a reversible step with a bath. Every number of the two-sector walk is
reproduced from that construction. Premise (c) of paper 6 is derived (`Locks.lean`, `antiparticle_frame`) and run.
