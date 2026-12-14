# HAND-5 amendment 2: gate G-W6 restated as the pointwise identity and three line pairs

Committed alone, before any run of the gate it states. It changes no outcome cell of the frozen stake
(`HAND5_STAKE.md`), no other gate, no branch and the read. The lead's ruling of 2026-12-13, from the numbers below:
G-W6 is an instrument check of an identity, and 54 reversed lines are not what it takes to make it.

**Seen when this was written.** The stake, amendment 1 and the record of the light line (`hand5_runs/`). The whole of
`hand5_runs/GW6_IDENTITY.txt`, taken at the staked `λ = 1` as differences and counts only, with no value read:

1. Pointwise (`engine/kernel/gw6_identity.mjs 100000`, `kernel_h5.wasm` `3cb5be4c...`): the reversed carrier's
   integrand (plants `0x10`) at `(q, k)` against the forward carrier's at `(-q, -k)`; `k` uniform on `[-π, π)^3`, `q`
   along a random axis with `|q|` uniform on `[0.00625, 0.035]`, the field uniform on `0..3`. 100,000 points;
   bit-equal 887 (by field 0 of 24,943; 263 of 24,788; 337 of 25,146; 287 of 25,123); largest |difference|
   `5.507e-14`; largest relative `8.271e-7` (where the value is near zero); largest `|difference| / (1 + |value|)`
   `2.907e-14`; largest real-part distance 2,176,996,576 units in the last place.
2. One line pair (`engine/kernel/gw6_linepair.sh 0 0 0.035 1e-4 2`: the CPU driver, scalar, axis 0, `q = 0.035`,
   `tol = 1e-4`, 2 threads), forward and reversed: `|dE2|` re `2.168e-18`, im `2.173e-17`, relative re `6.188e-15`;
   evals 21,825,536 and 21,825,536; boxes 341,024 and 341,024; capped 0 and 0; exterior boxes 85,504 and 85,504;
   cube boxes 189,216 and 189,216; shell boxes 66,304 and 66,304.

Also seen: the pointwise gates' replay (`hand5_runs/CHECKS_MATRIX_replay.txt`), whose line "G-W6 identity on the
integrand (reversed at `(q, k)` against forward at `(-q, -k)`, 4 lambdas x 20 points x 4 fields): `1.51e-14`;
P-W10: `822.926`: convicted" holds the identity on the Rust referee; and the operation count of section 2, which
records sizes and counts and no difference.

## 1. What G-W6 reads, and where the stake's `1e-10` holds

The reversed carrier is `τ_x W(-k) τ_x` (stake section 3, G-W6). The reversed line therefore integrates the forward
integrand at the mirrored points: the rule points of the reversed line are the forward line's negated, bit for bit (the
nodes of list 1 are list 0's negated, the exterior's grid and the Gauss nodes are symmetric, and `-c + h x = -(c +
h (-x))` in round to nearest). The two carriers multiply their matrices in another order, so each point's value agrees
to rounding, not to the bit (item 1). The identity is carried by part (a), pointwise.

A line is computed to its tolerance `T(q)` on `E2` (amendment 1). `Z = E2 / (2 N_f q^2)`, so a change of `T(q)` in one
line's `E2` moves its `Z` by `T(q) / (6 q^2) = 1e-10 / (6 q_min^2) = 4.267e-7` at every `q` of the window. The reader's
`D0` is `Σ c_q Delta_q` with `c_q = 1.5276, -7.8551, 5.8590, 9.3369, 2.4629, -10.3312` for `q = 0.035 .. 0.00625`
(the 6-point fit; `Σ c_q = 1`, `Σ |c_q| = 37.37`), and `delta_gamma` is the mean over the six pairs of `D0 / 2`. One
scalar line (axis `a`, `q`) enters two pairs, with weight `c_q / (36 q^2)` on its `E2`; one link line enters one pair,
with weight `c_q / (72 q^2)`. A change of `T(q)` in one line therefore moves `delta_gamma` by `1.1e-7` to `7.3e-7`
(scalar) and `5.4e-8` to `3.7e-7` (link): three to four orders above `1e-10`. **The stake's `1e-10` on `delta_gamma`
holds only when the two carriers' adaptive trees are the same.** A single accept-or-split decision that falls the other
way (a box whose error sits within a few last places of its limit; with item 1's `3e-14` per point this is rare, and
over the read's 2e7 boxes it is not excluded) moves a line by up to its tolerance, and a correct instrument would then
fail the gate as staked. Part (b) is written so that it cannot.

## 2. G-W6, part (a): the pointwise identity

On the 100,000 points of item 1 (the same seed and order, `gw6_identity.mjs`, on the certified `kernel_h5.wasm`), each
point's `|difference| / (1 + |value|)` (the larger of the real and imaginary parts, `value` the forward carrier's) is
at most that point's own rounding bound

`b = 2 N u M / (1 + |value|)`, `u = 2^-53`,

with `N` the larger number of rounded `f64` operations (add, sub, mul, div, sqrt) of the two evaluations and `M` the
largest magnitude any of them produces. `N` and `M` are counted on the same points by `engine/kernel/gpu/h5count.cpp`:
the kernel's own translated code (`gpu/translate_h5.mjs`, one C statement for each WebAssembly instruction, the host
build bit-equal to `kernel_h5.wasm` on every pin) with each rounded operation counted. Counted when this was written
(sizes and counts only): rounded operations an evaluation 19,329 to 21,185 for the scalar and 48,230 to 51,174 for the
links; largest magnitude `24.0` for the scalar and `2.0e4` for the links (the `2 / (iz)^2` of `phi2` at `|z| = 1e-2`);
the largest `b` over the points `1.128e-10` (scalar) and `2.12e-7` (links). The bar is each point's `b`; it is the
first-order bound of `N` roundings each at most `u M`, on each of the two evaluations, not the measured difference with
a margin. The gate prints the count of points over their bound (it must be 0), the largest `|difference| / (1 +
|value|)`, the largest ratio of that to `b`, and no value.

## 3. G-W6, part (b): three line pairs

Three pairs, each a forward line and its reversed line (plants `0x10`, the reversed carrier's own `I0` for a link) at
the read's tolerances on a certified device point, through the batched driver: the scalar along axis 0 at `q = 0.035`,
`T(q)`; the link `A_1` (field 2) along axis 0 at `q = 0.035`, `ID` at `3 T(q) / 4`; the link `A_2` (field 3) along
axis 0 at `q = 0.00625`, `ID` at `3 T(q) / 4`. For each pair the gate prints, for both carriers, evals, boxes, capped
and the exterior, cube and shell box counts, and judges `|dE2|` (the larger of the real and imaginary parts) in one of
two cases:

- **Case 1, the trees are the same** (every count equal). `|dE2| <= B1`, the rounding bound
  `B1 = ρ (W + A) + 2 u n A`. Here `A = (2π)^-3 Σ |w ĝ| Σ_v |c_v f_v|` is the line's absolute mass (every accepted
  box's rule points, `w` the rule weight, `ĝ` the rule's own factor (`g`, `jw` or `ww`), `c_v` the coefficients of
  `D`, 1 for the scalar and `1/2, 1/2, 1` for a link), and `W = (2π)^-3 Σ |w ĝ| Σ_v |c_v|`. Both are formed by the
  batched driver from the values it sums (an option that changes no bit of the line; printed only as part of the bound).
  `n = 64 + 8 + N_acc + N_tasks` bounds the additions on any path from a point to the line (the 64-point rule, the
  eight-sum, the task's accumulator of `N_acc` accepted boxes, the sum over the tasks). `ρ = 2.907e-14` is part (a)'s
  largest measured `|difference| / (1 + |value|)`, the size of the identity on the integrand, which part (a) gates
  against its derived bound. `B1` is printed.
- **Case 2, a split flipped** (some count differs). `|dE2| <= 2 T(q)`: each line stands within its own tolerance of
  the integral (for a link `3 T(q) / 4 + T(q_min) / 4 <= T(q)`, its `ID` and its `I0`). The gate prints how many boxes
  differ in each class and the case.

Part (b) is not judged on `delta_gamma`: the stake's `1e-10` on `delta_gamma` is met exactly when case 1 holds for the
pairs, and section 1 shows what a flipped split does to it; the gate prints, for each pair, `|dE2|` times its line's
weight in `delta_gamma` (`|c_q| / (36 q^2)` scalar, `|c_q| / (72 q^2)` link) beside `1e-10`, reported, deciding
nothing.

## 4. Plant P-W10

The reversed carrier built with `beat_rev_list()`'s matrix in both blocks (plants `0x20`); it is nonzero in the sector the
plant acts on, the reversed carrier's partner block, away from the nodes.

- **Part (a)** on the same 100,000 points with plants `0x20` in place of `0x10`: it must put points over their bound.
  The expected failing number: the plant replaces the partner block `U(k)†` by the reversed list's own walk, a
  different matrix away from the nodes, so the planted integrand differs from the forward one by an amount of the
  integrand's own size: `|difference| / (1 + |value|)` of order `1e-1` to `1e0` and above on most points, against
  bounds of `1e-10` to `1e-7`. The referee's own check of the same plant reads `822.9` (`CHECKS_MATRIX_replay.txt`).
- **Part (b)**: the scalar pair's reversed line taken with plants `0x20` must differ from the forward line by more than
  case 2's bound, `2 T(0.035) = 6.272e-9`.

## 5. What does not change

The stake's `1e-10`, every other gate, every branch, every bar and the read. The 54 reversed lines of the stake's
G-W6 (and of `SPEC_HAND5_DRIVE.md` section 3) are not taken; G-W6 is parts (a) and (b) and P-W10 as above.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BAR-FROM-THE-READ, M-LOOP-BLIND, M-DEVICE-CLASS

- M-PLANT-OBS, M-PLANT-SECTOR: P-W10 names the two parts it must turn and its failing numbers, in the carrier's
  partner block, the sector it acts on.
- M-CONTROL-CANNOT-FAIL: G-W6 as staked could fail a correct instrument on one flipped split; part (b)'s two cases
  remove that, and P-W10 shows each part can fail.
- M-BAR-FROM-THE-READ: part (a)'s bar is the operation count's bound; part (b)'s are the count of additions with the
  line's absolute mass, and the line's own tolerance; none is set from a value of the read.
- M-LOOP-BLIND: no loop marginal is read.
- M-DEVICE-CLASS: part (b)'s lines are taken on a device point certified bit for bit against the CPU kernel and the
  CPU driver (`SPEC_HAND5_GPU.md`, gate G-DWg), so the device class does not enter them; part (a) runs on the CPU
  kernel itself.

witness: `CIRISHolon.MirrorCarrier.node_carrier`
