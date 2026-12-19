# The kernel, PLACE-MOVE-1: per-beat class weights on lane R's BREAK-RANK-ONE-3 carrier. The contract

Committed alone, before any code. Stake: `conformance/unify/PLACE_MOVE1_STAKE.md` (frozen at d160bcf2, the moves named at
a2b2fa82, recorded at a1aef373 on `unify/place-move1`). Branch `kernel/s1x-place-move1`, off `kernel/s1x-br3` (800db5c0).

## 0. What changes

**Nothing in the kernel.** Lane R's certified kernel (`conformance/unify/break_rank_one1_run/tools/kernel.wasm` on main, digest
`6e83934a..`) and its runner (`mr1_run.mjs`, `ce93adce..`) already answer campaign 131's `B` request with a per-beat series
of `sum_{i in g} fidelity_vec(rho, v_i)` over a group `g` of the request's vectors (`br1ref.rs`, the request language).
A class weight is that series with `g` the class's two sectors. The change is in the referee stage `br3ref` only: a stage
`cw` that writes the requests.

## 1. The stage `cw`

`br3ref cw <L> <schedules> <h-bits> <eps-bits> <beats> <tag> <out> [start=<s>] [draw=<i,j,..>]`

For every mode of AS1's list (`vc_modes`), or the drawn ones, on T(eps) (V-C with direction 1's sub-steps at size times
`1 + eps`, `turned`), with the block built at place 0 and spin axis `(1, 1, 1) / sqrt 3`:

- the start `psi = B_s`, `s` from `start=` (default `0`), `embed` of `sector (s)` on T(eps)'s own six copies;
- the vectors `B_0 .. B_5` in that order (`m = 6`);
- three requests, one for each class `l = 0, 1, 2`, keyed `<tag>|<mode>|<s>|<l>`:
  `B <spec> 0 <h> <beats> <psi> 6 <B_0 .. B_5> 2 <l> <l + 3> <the first <beats> tokens of AS1's schedule>`.
  The kernel's answer is `w_l (t)` for `t = 1 .. beats`, then the six sector weights after the last beat.
- `<out>.ref`, one line a mode: `<tag> <mode> <eps> <D> <dep> <ratio> <split>`, every f64 as the hex of its bits, where
  the six eigenphases are built from successive differences: `delta_j = -arg (lam_j conj (lam_{j-1}))` wrapped into
  `(-π, π]`, `E_j - E_0 = sum_{i <= j} delta_i`; `D = (E_5 - E_0) / 5`; `dep = max_j |E_j - E_0 - j D|`;
  `ratio = |D| / (2 π eps)` (`0` at `eps = 0`); `split = 1` when `|D| > 6 n u` (`n u = 1.07e-14`), else `0`.
  `lam_j = <u_j | B_q | u_j>` as `six` computes it.

Channel (a), `h` the record's `2/512` for the read; the read first and then the walk, one read a beat, as `emit`.

## 2. Gates and plants of this contract

- **G-BITS** (bit for bit, EXACT). At each staked `eps`, the 96 series (32 modes drawn by BREAK-RANK-ONE-3's LCG
  `br3_host.mjs draw`, three classes) from lane R's runner on the kernel equal `br1ref answer kernel`'s in every bit.
- **P-BITS.** The same 96 requests with `eps` moved by `1e-9` (one ulp-scale step in the bits of `eps`, then `+ 1e-9`)
  answered by the kernel, against the referee at the unmoved `eps`: G-BITS must fail on 96 of 96.
- **G-ZERO** is BREAK-RANK-ONE-3's (`br3ref pin` and `zero` at `eps = 0`, its host's `gzero`), unchanged.

misfits: M-PLANT-OBS (P-BITS names its failing count), M-PLANT-SECTOR (P-BITS acts on the carrier's turn, nonzero in every
series, the sector the plant acts on)

witness: none, this branch carries no spine for the step; the contract changes no carrier, and the stake it serves (`PLACE_MOVE1_STAKE.md` on main) carries the witnesses `SixCopies.class_is_two_sectors` and `ForcedThree.step_three_keeps_class`
