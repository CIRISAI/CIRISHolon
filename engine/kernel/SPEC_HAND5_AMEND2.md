# The kernel, HAND-5, amendment 2: three reuses that change no output bit

2026-12-13. Committed alone, before the fragment that implements it. Amends `engine/kernel/SPEC_HAND5.md` and
`SPEC_HAND5_AMEND1.md` without modifying them. Every name, offset, input, output, refusal and export stays as there;
the operation order of SPEC_HAND5 section 3 stays binding. This amendment states three changes to `h5/e0_hand5.wat` as
the permitted reuse of SPEC_HAND5 section 3 ("any value may be computed once and reused where its operands have the
same bits"), and says why each leaves every output bit where it is.

## What has been seen

The kernel `kernel_h5.wasm` (`sha256 300e34257f6ab9cfbb3e41971686eb13a0a20b4ec7fb2d4efe74caa5162302e4`) is certified
(`gate_hand5.mjs`, `plants_hand5.sh`), and gates G-DW (`7652ebf1`, `conformance/unify/hand5_runs/G_DW_gate.txt`, 7,421 s)
and G-DWa (`94c71900`, `G_DWa_gate.txt`, 6,900 s) pass on it. The spike `conformance/kernel_spike/SPIKE_H5_LIGHT.md`
(branch `kernel/final-spike`) built the three changes on a copy of the fragment (`spike/h5_light/e0_v_all.wat`) and saw,
on that copy: `gate_hand5.mjs` 16,384 points, 72 special, 14 refusals and 64 box rules, 0 differing; its plant run
P-W2, P-W3, P-W5, P-W8 and P-W10 caught and REV equal; 6,400 `f64` of bench points at `lam = 1`, `q = 0.035`, 0
differing from the certified binary; and the same cost-only driver line (scalar, `q = 0.035`, `tol = 1e-4`, 4 threads)
with every count equal, in 126.3 s against the certified binary's 361.1 s. Interleaved timing, fastest of 60 batches:
32.2 to 10.5 microseconds a call on the scalar field (3.06x), 39.6 to 19.0 on a link (2.09x). Every driver line the
spike took was cost-only; no value of an integral on the four-band carrier was printed or read.

## The rule the three changes rest on

In round to nearest, `x + y` is `-0.0` only when both `x` and `y` are `-0.0`. `mul4`'s accumulator starts at `+0.0`
(SPEC_HAND5 section 1), so it is never `-0.0`; adding a `+0.0` or a `-0.0` to it leaves it unchanged. A complex product
with a factor whose two parts are `+-0.0` and a finite other factor has two parts that are `+-0.0`. So dropping, from an
entry's sum over `l`, a product whose factor is `+-0.0` leaves the entry's bits, provided every value is finite; the
remaining products are added in the same order from the same `+0.0`. Every entry of a `mul4` result is such an
accumulator, so no entry of a product, or of a sum of products (`add4`), is `-0.0`. The driver already refuses a
non-finite output, and the gate checks every pinned point.

## 1. `$h5_mul4` written straight (SPEC_HAND5 section 1, `A.mul4(B)`)

The loops over `i`, `j`, `l` are unrolled, each address is a constant offset, and `$l1_cmul`'s two lines
(`re = (ar br) - (ai bi)`, `im = (ar bi) + (ai br)`) are written in place of the call. Each entry is still
`acc = (+0.0, +0.0)` and `acc = acc + (A_il * B_lj)` for `l = 0, 1, 2, 3` in order, each product formed first. The same
operations on the same operands in the same order: no bit moves. Used by every product of sections 3.5 and 3.7 that
is not replaced by section 2 or 3 below.

## 2. `$h5_ede`: the products `E D F` of section 3.5

Each of the 21 `mul3` of section 3.5 (`V2`'s 9, `OUT[g]`'s 3 each, `BACK[g]`'s 3 each) is `((E D) F)` with `E` and `F`
from `{Ek, Eq[g], E2k, Eo[g], Eb[g]}` and `D` from `{Dk, Dq[g], D2, Do[g], Db[g]}`.

- Every `E` has `cs4`'s pattern: an entry `(i, j)` with `j` not `i` and not `i xor 2` is `+-0.0`. `fval`, `fd1`, `fd2`
  build it with `cs4` (those entries `+0.0`); `sc4` by a real `(c, +0.0)` keeps them `+-0.0`; `E2k`'s `add4` of two
  such matrices keeps them `+-0.0`; with field 0, `E2k`, `Eo`, `Eb` are `ZERO4`.
- Every `D` is `bdiag`: an entry `(i, j)` with `i >> 1` not `j >> 1` is `+0.0` (with P-W10 the blocks are copies of
  walk matrices, the same pattern).

So `(E D)_ij` has one product whose factors are not structurally zero, at `l = i` when `i >> 1 = j >> 1` and at
`l = i xor 2` otherwise: `$h5_ede` forms it as `(+0.0 + p_re, +0.0 + p_im)`. `((E D) F)_ij` has two, at
`l = min(j, j xor 2)` then `l = max(j, j xor 2)`: it is `(+0.0 + p_1) + p_2` part by part. By the rule above these are
`mul4`'s bits. `$h5_addede` is `$h5_ede` into `H5_T2` then `add4`, as `$h5_addmul3` is.

## 3. Field 0's dropped terms, and the traces' last product (SPEC_HAND5 sections 3.5 and 3.7)

- **Field 0.** `E2k`, `Eo[g]`, `Eb[g]` are `ZERO4`, so every term of section 3.5 that carries one of them is a matrix
  of `+0.0` (a product with a `+-0.0` factor in every term of every entry, from `+0.0`). With the first term of `V2` and
  of `OUT[g]` such a matrix, `V2 = ZERO.add4(T)` equals `T` (no entry of `T` is `-0.0`), and every later zero matrix
  added leaves the sum unchanged. So with field 0 the kernel takes `V2 = ede(Ek, D2, Ek)`,
  `OUT[g] = ede(Eq[g], Do[g], Ek)`, `BACK[g] = ede(Ek, Db[g], Eq[g])`, and nothing else of section 3.5. Fields 1 to 3
  take section 3.5 as written.
- **The trace of a product needs its diagonal only.** `tr4m(A.mul4(B))` reads only the four diagonal entries of the
  product. `$h5_trlast(A, B)` forms entry `(i, i)` exactly as `mul4` does (from `+0.0`, `l = 0 .. 3` in order) for
  `i = 0 .. 3` and returns `((d00 + d11) + d22) + d33` part by part. It replaces `PF0.mul4(V2)` then `tr4m` in 3.7 step
  1, and the last `mul4` and `tr4m` of each `trp`.
- **One product reused.** For `g = 0` both traces of 3.7 step 2 begin with `PF0.mul4(BACK[0])`; it is formed once
  (in `H5_T3`) and both use it: the same operands' bits, SPEC_HAND5's permitted reuse. Each `trp` is then
  `trlast((T3.mul4(PE or PFq)), OUT[g])` with `T3 = PF0.mul4(BACK[g])`, the association `((A B) C) D` unchanged.

Nothing else in the fragment changes: the masses, the lists' parts (`$h5_parts` and HAND-1's routines), the partner's
vertices, `D`, `E`, `filled`, the box rule and the exports are as certified.

## 4. What certifies the new binary

All on the binary built by `build_h5.sh` from the amended fragment, before any line of `SPEC_HAND5_DRIVE` section 3:

1. `gate_hand5.mjs` in full: 16,384 points, 72 special, 14 refusals, 64 box rules, each `0 differ`; 0 imports, 501
   pages before and after.
2. `plants_hand5.sh`: the pins JSON's digest checked, the regime (no `memory.grow`, no import), and P-W2, P-W3, P-W5,
   P-W8 and P-W10 caught, REV equal to its referee.
3. `pins_hand5.json` byte-identical (its digest line unchanged); the `kernel_h5.wasm` line of `pins_hand5.sha256`
   takes the new digest, and the old digest `300e3425...` is the one recorded here.
4. Gate G-DW rerun (`gate_hand5_drive.sh` with the twin `hand5_drive_ref` at 4 threads): cases (i) to (iv) match and
   P-DWt is caught. The record of the old run states the matches and not the lines' bit patterns; the twin binary is
   the same file (`sha256 ee7162d7...`, built before the old run) and does not read the kernel, so the new driver
   matching it in every bit pattern and count is the new driver matching the old one in every bit pattern and count.
5. Gate G-DWa rerun (`gate_hand5_drive_a.sh` at 12 threads, as before): its four count lines, minus `secs=`, and its
   three printed differences equal `G_DWa_gate.txt`'s character for character, and the gate passes.

A red line in any of these: the old binary stays the certified kernel and this amendment is answered by a finding.

Nothing in `conformance/unify/HAND5_STAKE.md`, `SPEC_HAND5.md`, `SPEC_HAND5_AMEND1.md` or the drivers' specifications
changes.
