# Blind review: SPEC_S1X amendment 5 (draft), `sxr_kread`

Reviewed: `.claude/drafts/s1x_lane_r/SPEC_S1X_AMEND5_DRAFT.md` as it stood on 2026-12-07. Read against `origin/kernel/s1x-build`
(`SPEC_S1X_AMEND2.md`, `SPEC_S1X_AMEND3.md`, `SPEC_S1X_AMEND4.md` as committed at `193f9142`, `S1X_RESULTS.md`,
`s1x_lane_r_prefreeze/REVIEW.md`, `src/d1_blockx.wat`, `holon-gpu/s1x/sxr.cu`, `translate.mjs`, the pin files, the frozen
`moving_read.rs`), `origin/omega/one-read1-run` (`one_read.rs`, blob `b2884909…` confirmed at `8f96b5c4` and at the branch tip;
`examples/one_read1.rs` `g0`, `g4`; `REFEREE_G1_G5.md`), ONE-READ-1's stake and amendment 1 on `origin/main`, and the drafted
`ONE_READ1_AMEND2.md` (re-read after its section 5 appeared while this review ran).

**What was run, and where.** Node only, no GPU, nothing at ONE-READ-1's staked point (no `L = 12`; no `d = +3`; `h` in `{3, 5}/512`,
never `{1, 2, 4, 16}/512`). Scripts: `review5/kread_check.mjs` (output `kread_check.txt`) and `review5/kread_check2.mjs`
(`kread_check2.txt`). They port `one_read::kraus`/`apply`/`CMat::mul` and `Block::read` channel A operation for operation into f64
JavaScript (no fused multiply-add, IEEE `sqrt`), with `Math.cos/sin/exp` standing in for libm, `l1_sincos` and `$a_exp`, and a random
SU(2) per momentum standing in for V-C's `B_q`. Grid: `L` in `{4, 8, 9, 16}`, axes `(2,2,1)/3`, `(0.6, 0, 0.8)`, `(1,1,1)/sqrt 3`,
16 periods with `sigma2 = (18 b + 1) mod 2L` (V-C, place 1, `d = +1`), one-momentum and three-momentum pure states, plus 20 drawn
mixed states per `L`. The stand-in decides identities and plant landings exactly (they hold for any input bits); its magnitudes are
indicative of the kernel's, not the kernel's.

**The headline.** As drafted, the build can end only in outcome (d): four of the eight plants cannot turn any gate red. XK-P2 and
XK-P3 change no bit of any output (both are identities of the arithmetic), XK-P4 is the same bits as `kraus` for every
`h <= ln 2`, and XK-P5 lands at `1.9e-2` of XK3's bar. Section 7 makes a missed plant (d). Each has a replacement below with its
landing computed.

---

## Must-fix

### M1. XK-P2 cannot fire: every Kraus operator here is Hermitian in its bits

The plant column says "`K1` is Hermitian only to rounding; the pins name the entries that change". That is false. With step 2's
formula, `A[2j+t][2i+s]` is `conj(A[2i+s][2j+t])` exactly: `p_ji = PHI_j conj(PHI_i)` has the same two products as `p_ij` in its real
part, summed in the same order, and `fl(b - a) = -fl(a - b)` in its imaginary part; `pauli_dot`'s `v_ts = conj(v_st)` exactly; and
`cmul(conj p, conj v) = conj(cmul(p, v))` exactly. `A.mul(A)` is then Hermitian in value (the skip only drops zero products), and so
are `K0` and `K1`. Measured over 96 `(L, axis, sigma2, mode)` cases: `A`, `K0` and `K1` differ from their adjoints in **0** entries by
value; `K1` and `K1^dag` differ in bits only in the sign of zeros (6,224 parts), which never survives a sum that starts at `+0`. The
plant: **0 of 480,384** `RHO` parts differ at periods 1, 2 and 16, in 0 of 48 records.

**Replace** the XK-P2 row with:
> | XK-P2 | `dag` read on the fly without the conjugate (`K[j][k]` in place of `conj(K[j][k])`), in `Y` and `Z` | XK1 | every period: the
> Kraus operators are complex, so `K^T != K^dag` (measured: 477,845 of 480,384 `RHO` parts, 48 of 48 records) |

and add to section 1, step 5: "`K0` and `K1` are Hermitian in value (their adjoints differ only in the sign of zeros), so `dag` and
no-`dag` give the same bits; the binding text keeps `dag` for `apply`'s form, and no plant can convict its absence."

### M2. XK-P3 cannot fire: the skip changes no bit

Amendment 2 says this itself (section 1, data-dependent branches): "a skipped product is `+-0` into a sum that starts at `+0`, so the
kernel skips exactly where the instrument does". For finite operands a dropped skip adds `+-0` to a running sum that is never `-0`
(`+0 + -0 = +0`, and a nonzero sum is unchanged), so the output is the same bits. Measured: **0 of 480,384** parts, 0 of 48 records.

**Replace** the XK-P3 row with an order plant, which is what the skip text actually protects:
> | XK-P3 | the fragment summing `K0.mul(RHO)`'s `k` in falling order (the referee unchanged) | XK1 | every period (measured: 269,837 of
> 480,384 `RHO` parts, 48 of 48 records) |

and add to step 1's binding sentence: "The skip is bit-irrelevant for finite operands (amendment 2, section 1); it is kept so the
device's loop is the referee's."

### M3. XK-P4 cannot fire: the planted `c0` is `kraus`'s `c0` in every bit for `h <= ln 2`

With `x = exp(-h)` in `[1/2, 1]`: `2x` is exact; `2x - 1` is exact (Sterbenz); `1 + e = 2x` is representable, so exact; `/ 2` gives
`x` back. So `c0 = 1 - sqrt(x)`, the instrument's `c`. Likewise `1 - e = 2 - 2x` is exact and `(1 - e)/2 = 1 - x`, so
`s1 = sqrt(1 - x) = sqrt(2p)`. The plant's `1.0 - sqrt(1.0 - (1.0 - exp(-h)))` is `1 - sqrt(x)` too (`1 - x` and `1 - (1 - x)` are
exact). Measured over `10^6` values of `h` in `(0, ln 2]`: `c0` equals the instrument's `c` in every bit, `s1` equals `sqrt(2p)` in
every bit, and the planted `c0` equals `kraus`'s in all `10^6`. Above `ln 2`, `e < 0` and `kraus` refuses (`Refusal::Width`).

So the weights the host writes are exactly the weights `Block::read` uses: the two routes differ only in operation order. That is
worth stating in the file. It also means the XK-P4 row can never fire and must be replaced.

**Second problem in the same row: XK2 cannot see the host's weights.** Section 3 has platform-mode `kread` "calling `one_read`'s
functions directly", so it forms `c0` inside `kraus` from `e`, and XK2 compares `kraus` with `kraus`. If instead the referee (both
modes) calls `one_read::kraus(&A, e)` with `e` from `h` and the mode's `exp`, then **XK1** is the gate that sees a wrong host weight
(kernel from host `(c0, s1)` against referee from `e`).

**Replace** section 3's first bullet with:
> - `holon-kernel-ref/src/walkr/`: `kread(sigma2, h)` in both modes: `A` built as step 2 builds it from the mode's `PHI`;
>   `one_read::apply(&one_read::kraus(&A, e)?, &RHO)` with `e = 2.0 * exp(-h) - 1.0` and `exp` the mode's. The pin script hands the
>   kernel `(c0, s1)` formed from the same `e` by `kraus`'s two expressions, and records `h` beside them. So XK1 compares the
>   kernel, run from host-written weights, with `kraus`'s own weights: a wrong host weight turns XK1 red.

**Replace** the XK-P4 row with:
> | XK-P4 | the host writing the weights of `h/2` at a call whose `h` is `h` | XK1 | every call (measured: `1.76e-4` on the largest `RHO`
> part after one period) |

**Replace** XK2's text with: "XK2 is true by construction: platform-mode `kread` is `one_read::apply(&one_read::kraus(&A, e)?, &RHO)`.
It is printed and decides nothing." Then drop XK2 from section 7's (d) list, or keep it labelled "(by construction)".

### M4. XK-P5 cannot fire through `kread`

Moving `l1_sincos`'s `C1` by `1e-12` relative moves a `PHI` entry by at most about `1.6e-14` relative (`C1 y^4` with `|y| <= pi/4`).
Through `kread` that enters `RHO` scaled by `c0 ~ h/2` and `s1^2 ~ h`, about `1e-16` a period, against XK3's `1.4e-14` a period.
Measured, XK3 ratio with the plant: **`1.85e-2`** (plant alone `1.59e-2`). The ratio scales with the move: `1e-11` gives `2.4e-2`,
`1e-10` gives `0.26`, `1e-9` gives `2.75`. (XR-P10 was caught at `4.72` on amendment 2's read script because that script includes
`sxr_deriv`, whose `OUT` carries `PHI` at full weight.)

Also, `PHI` here is lane R's certified `r_phi_set`, the same call `sxr_read` makes (step 1 says so). XR1 trig and XR-P10 already
convict it. XK-P5 adds nothing that is not already certified.

**Replace** the XK-P5 row with either:
> (a) drop XK-P5, and say in section 6: "`PHI` is `r_phi_set`, certified by XR1 (trig) and XR-P10; no plant here re-convicts it", or
> (b) | XK-P5 | `l1_sincos`'s `C1` moved `1e-8` relative, fragment and referee alike | XK3 | every period on the read's sites (landing
> computed on the referee before the freeze; the stand-in gives about `27` times the bar) |

### M5. `sxr_kread` must clear `out_ok`, as `sxr_read` does

`$sxr_read_l1` stores `out_ok <- 0` before it changes `RHO` (`d1_blockx.wat`, line 569). Amendment 2 refuses `sxr_fid_out` "before
an `sxr_deriv` on the current state". The draft says "`OUT`, `out_ok` and `RHO`'s other uses are unchanged". If `sxr_kread` leaves
`out_ok` alone, then `sxr_fid_out` after `sxr_deriv, sxr_kread` reads an `OUT` from a state that no longer exists, and the call is
not refused.

**Replace** in section 2: "`OUT`, `out_ok` and `RHO`'s other uses are unchanged" **with** "An accepted `sxr_kread` sets
`out_ok <- 0` before it writes `RHO`, as `sxr_read` does. `OUT` is not written." Add one refuse line: `sxr_deriv`, `sxr_kread`,
`sxr_fid_out` must return `-1.0` and add 1 to `refusals_r`.

### M6. The kread script cannot be built as written: "each class" at `L = 4, 8, 16`; the frame list's `sigma2`; nothing drawn

- **Classes.** The class states (G4's `psi_lc`, `qi = r (2L/3)`) need `3 | L`. At `L = 4, 8, 16`, `2L/3` is not an integer. "From
  `block_vec` pure states of each class" has no meaning there. (`block_vec` is one momentum; a class state is three.)
- **The frame list at `d = +1`.** `Plane::sigma` gives `sigma = (1/3) s`, with the frame's front sums `0, 0.5, 1, 2, 2.5`. At place 0
  `2 sigma` is an integer. At places 1 and 2 it is `1/3` and `2/3` off an integer, in all 16 periods at every `L` (measured). V-C at
  `d = +1` is an integer at places 0, 1 and 2 (measured). The draft names "the frame list" with no place.
- **"Nothing is drawn"** leaves `k`, the spinor, `qi` and the mixed states unnamed.

**Replace** section 4's grid sentence and the kread bullet with:
> `L` in `{3, 9, 16}` (3 and 9 carry the three classes; 16 is the largest `L` `sxr_kread` takes); V-C at place 1 and the frame at
> place 0; plane `d = +1`, with `sigma2 = 2 sigma` computed by the host in integers: V-C place 1, `sigma2 = (18 b + 1) mod 2L`; the
> frame at place 0, `sigma2 = (2 b) mod 2L`. The host checks `2 sigma == sigma2` against `Plane::sigma` at every call and refuses the
> script if it fails. Axis `(0.6, 0, 0.8)` and `(2,2,1)/3`; `h` in `{3/512, 5/512}`. `k` from L1's generator, seed `0x5358_2026`,
> restarted per script, as amendment 2, section 6. States: at every `L`, `block_vec(band_plus, qi)` at two drawn `qi`; at `L = 3, 9`
> also the three class states `psi_lc`; and one drawn mixed state per `L` entered by `sxr_rho_set`, which is the referee's
> `G G^dag / tr`.

Also add to section 4, "kread": "and at `c0 = s1 = 0` (`h = 0`): `RHO` is unchanged in every bit except the sign of zeros, EXACT."
This holds by the arithmetic (`K0 = I`, `K1 = 0`, every product by `1` or `0` exact). It is a free EXACT row, and it convicts any
weight sign error.

### M7. XK0's pin rule contradicts the record

"In every earlier `pins*.sha256` only the `kernel.wasm` line changes." On `kernel/s1x-build` every earlier `pins*.sha256` holds the
`kernel.wasm` of its own lane's pin time (`35fa0825…` in `pins1r`, `pins2`, `pins3`, `pins3p`, `pins4`, `pinsl1`, `pinsx`; `6a7a9701…` in
`pins.sha256`; `pins3n.sha256` has none). The current kernel is `6e83934a…`. XR4 was read with "all 17 earlier pin and table files
byte-identical when regenerated, and none changed in git". Lane R has `pinsr.json` and `d5_table_s1x_r.wat`, and no `pinsr.sha256`.

**Replace** XK0 with:
> **XK0 the earlier pins.** Every earlier pin and table file (the 17 of XR4, `pinsr.json` and `d5_table_s1x_r.wat` included)
> regenerates byte-identical, and none is edited in git. A `pins*.sha256` file's `kernel.wasm` line names the kernel that lane was
> pinned on and is not rewritten. `pinr.rs`'s default `--scripts` list stays `trig,block,read,refuse`. Stage `k` runs only when
> named, restarts the generator, and writes `pinsrk.json` and `pinsrk.sha256` (`pinsrk.json`, `kernel.wasm`), never `pinsr.json`. EXACT.

### M8. The "beside the instrument" script feeds no gate, and G4-op needs exactly that comparison on the tier

Section 4 runs "the same periods through `sxr_read(0, sigma2, h)`, for XK3", but XK3 compares kernel mode with platform mode of
`kread` and never `kread` with `sxr_read`. Amendment 2's (d2) bounds G4-op as the operator form against the instrument, `E_R = 256 u`
a period. On the kernel the clean comparison is `sxr_kread` against `sxr_read`, both in kernel mode. They have the same `PHI` bits
and (M3) the same weight bits, so only the operation order differs and `E_R` applies unchanged. Add:

> **XK6 the two orders on the kernel.** On the kread script's periods, `sxr_kread` against `sxr_read(0, sigma2, h)` on the same
> state: every part of every `RHO` entry, and the fidelity, within `t E_R(n, h)` after `t` periods, with
> `E_R(n, h) = 2 gamma (1 + c0 sigma_n^2)^2 + 2 gamma s1^2 sigma_n^2 + 2 c0 sigma_n^2 (gamma + 12 u)(1 + c0 sigma_n^2) + 20 u + 4 u + 32 u`,
> `gamma = sqrt 2 (n + 2) u` and `sigma_n = |n_2| + (n_0^2 + n_1^2)^(1/2)` (the norm of `|s_n|`). The ratio's median, 99.9th
> percentile and largest are printed. Plant: XK-P1 (it must turn XK6 red as well as XK1).

Derivation (Frobenius norm, per unit `|rho|_F`). `|P| = |phi| |phi|^T` with `| |phi| | = 1`, so `| |P| |_2 = 1`, and
`| |A| |_2 <= sigma_n <= sqrt 2`. Each `n x n` complex product rounds by at most `gamma |X||Y|` entrywise. Then:
`Y`'s two products give at most `2 gamma | |K0| |_2^2`, with `| |K0| |_2 <= 1 + c0 sigma_n^2`; `Z`'s give `2 gamma s1^2 sigma_n^2`;
`K0`'s and `K1`'s own entries give the `c0` term and at most `20 u` together with the final sum; `Block::read`'s update gives
`4 u`; the walk on two different states gives `32 u`. At `n = 64`, `h = 5/512`, diagonal axis this is `252 u = 2.80e-14`; at `n = 48`, `h = 2/512`, `200 u`.
Measured (stand-in): one application at most `2.0 u` on pure states and `11.7 u` on mixed states (relative to `max |rho|`), per
period over 16 at most `1.25 u`. XK6 cannot go red with no fault.

---

## Should-fix

### S1. XK3: "the kernel-mode `PHI` is the only source of a difference" is false, and the bar is not derived for this order

Section 1 has `exp` "the mode's", so `c0` and `s1` also differ between modes, by `$a_exp` against libm. That difference is about
`u` per period at these widths (`delta(s1^2) = s1^2 u / h`), small. Separately, `1.4e-14 T` is XR2 (b)'s bar, which amendment 2 calls
"expected, with room, not proved" (review M3) for `Block::read`. For `kread` the worst case between two modes is
`2 E_R + (phase term)`, up to `5.6e-14` a period at `n = 64`, four times the bar. Measured (stand-in): largest ratio `7.9e-3` on
`RHO`, `5.9e-3` on fidelities. So the gate will hold, but its text overclaims.

**Replace** "The kernel-mode `PHI` is the only source of a difference." **with** "The kernel-mode `PHI` (closed-list entries 1 and
5) and the kernel-mode `exp` in the host's weights are the only sources of a difference. The bar is XR2 (b)'s, expected with room,
not proved (amendment 2, review M3). The derived worst case is `2 E_R` a period (XK6's), which the gate prints beside it."

### S2. Section 2's scratch sentence is false: `T1` is also `sxr_read`'s

`$r_read_a2` writes `core` at `T1` (`0x90000`, 64 bytes) and `$r_read_a3` reads it back. **Replace** "which only `sxr_deriv` uses"
**with** "which `sxr_deriv` uses and `sxr_read` channel A uses for `core` (64 bytes at `T1`, written and read within one call)". In
"each overwrite the other's scratch; neither reads the other's", add `sxr_read` to the list. The offsets are fine:
`T1 + 0x30000 + 0x10000 = T2`, `T2 + 0x20000 = 0xF0000 < 0x110000`, and the largest entry is `0xFFF0` at `n = 64`.

### S3. Weight refusals: bound them to `kraus`'s domain, and check the pair

`c0` in `[0, 1)` and `s1` in `[0, 1]` admit weights `kraus` never makes (it refuses `e < 0`, so `c0 <= 1 - sqrt(1/2)` and
`s1 <= sqrt(1/2)`), and nothing ties `c0` to `s1`. The relation is `(1 - c0)^2 + s1^2 = 1`, not `c0^2 + s1^2 = 1`.
- **Derived tolerance.** `1 - c0 = r = fl(sqrt x)` exactly (Sterbenz), `s1 = fl(sqrt(1 - x))`. So `r^2 + s1^2 = 1 + 2 x d1 + 2 (1 - x) d2`
  with `|d| <= u`, which is within `2 u`. The check's own `fl(r r)`, `fl(s s)` and sum add at most `2 u`, and the `- 1` is exact. So
  `|fl(fl(fl((1 - c0)(1 - c0)) + fl(s1 s1)) - 1)| <= 4 u = 4.44e-16`, independent of the width, so right for every `h` in `[0, ln 2]`.
  Measured: at most `2.00 u` over `10^6` values of `h`; `0` at `h = 3/512`, `-1 u` at `5/512`.
- **What it convicts.** Any pair not from one `e`, for example `s1` from `h/2`, which moves `s1^2` by about `h/2`. A consistent pair
  from the wrong `h` passes; XK1 catches that (M3).

**Replace** "`c0` not in `[0, 1)`, `s1` not in `[0, 1]`" **with** "`c0` not in `[0, C0MAX]`, `s1` not in `[0, S1MAX]`
(`C0MAX = fl(1 - sqrt(0.5))`, `S1MAX = fl(sqrt(0.5))`, as bits in the table), or
`|((1 - c0)(1 - c0) + s1 s1) - 1| > 4 u` in that order of operations". Add to the refuse script: `c0 = 0.5`; `s1` of `h = 5/512`
with `c0` of `h = 3/512`; and `c0 = -0.0` (accepted: `-0 >= 0`, and `K0 = I` in bits).

### S4. XK4 and the device: name the PTX gate and the launch rule

Amendment 2 binds "a matrix that must be finished before it is read is a launch boundary". `sxr.cu` runs one thread per slot, and
channel A's three launches are phases of that one thread. `kread` has six finished-before-read matrices (`A`, `A2`/`K0` and `K1`, the
two left products, `Y`, `Z`). The draft does not say whether `kread` is one launch or several. Every instruction it needs is already
a certified row of the translator (`f64.load/store` and `i32.load` at slot offsets, `f64.add/sub/mul/neg/eq`, `i32` arithmetic,
`call $r_phi_set`, `$sx_cmul`); nothing is untranslatable.

**Add** to section 3, the device: "`sxr_kread` is one launch: one thread owns the block's slot for the whole call, as for every lane
R call in `sxr.cu`, so no matrix is read by a thread other than the one that finished it. A new `OP_KREAD` carries `i0 = sigma2`,
`f[0] = c0`, `f[1] = s1`." **Add** to XK4: "and the PTX build gate (amendment 3): every f64 operation `.rn`, no `fma`/`mad`; its count
printed." **Add** plant XK-P9: "`-fmad=true` | the PTX gate; XK4". The `a*b - c*d` in every `cmul` is where contraction would land.

### S5. The axis `(2,2,1)/3` is the colour image of a staked axis

The draft's off-point axis is the cyclic permutation of the staked `(1,2,2)/3`. It is off the point through `L`, `h`, `d` and the
place, so this is not a breach. But with `(0.6, 0, 0.8)` (exact zeros in `n_1` exercise the skip and the signed-zero paths) the
scripts are plainly unrelated. **Suggest** `(0.6, 0, 0.8)` and `(2,2,1)/3` together (as in M6).

### S6. `sxr_kread` restricted to `L <= 16`: say why and who it excludes

Lane R takes `L <= 32`. Packed stride-`n` scratch in `T1`/`T2` holds six `64 x 64` matrices. Campaign 131 and MOVING-READ-1 run at
`L = 12` and `6`, so nothing staked is excluded. **Add** one sentence saying so.

---

## Builder gaps (each a decision the builder would otherwise make alone)

1. **Return value.** Refusal returns `0`. Acceptance is not stated. **Write** "returns `1` when accepted (as `sxr_read`)".
2. **Argument types.** **Write** "`sigma2` i32; `c0`, `s1` f64".
3. **Order of refusal checks.** Amendment 2's `sxr_read_l1` checks `ch`, then ready, then `h`, then `sigma2`. **Write** the order for
   `sxr_kread`: ready (`block_ok`, `state_ok`), `L <= 16`, `|sigma2| <= 2^24`, `c0` finite and in range, `s1` finite and in range, the
   pair (S3). A refused call writes nothing: no `PHI`, no scratch, no `out_ok`.
4. **`PHI` is left written.** An accepted `sxr_kread` leaves `PHI` at its `sigma2`, as `sxr_read` does. **Write** this. A host that
   pins `PHI` after a `kread` would otherwise not know what it holds.
5. **`K0`'s scale and add, literally.** **Write** "`K0[a][b] = cadd(I[a][b], cmul(A2[a][b], [-c0, +0.0]))`, the product's four
   multiplications all formed (`a.re (-c0) - a.im 0.0`, `a.re 0.0 + a.im (-c0)`); `K1[a][b] = cmul(A[a][b], [s1, +0.0])` likewise".
   `K1`'s zero signs do not reach `RHO` (they enter only products into sums from `+0`), but `K1`'s bits are the referee's only if the
   zero products are formed. That matters if any later pin reads scratch.
6. **`-c0` is `f64.neg`.** Exact, but **write** it, so `0.0 - c0` (which turns `-0` into `+0`) is not used.
7. **Stage `k`'s scripts and files.** Name the gate script (`gate_s1x/gatek.mjs` or `gatek.mjs` at `engine/kernel/`?). Say whether
   `pinsrk.json` carries the referee's platform-mode values for XK3 or whether XK3 runs inside `gater_ref.rs` as XR2 (b) does. Say
   what `d5_table_s1x_r.wat` gains (nothing: `kread` needs only `0.0`, `1.0` and `C0MAX`, `S1MAX` if S3 is taken, as globals in a new
   generated line, which then changes `d5_table_s1x_r.wat` and XK0 must allow it). Better: put `C0MAX` and `S1MAX` as literal
   `f64.const` in the fragment, so `d5_table_s1x_r.wat` stays byte-identical.
8. **Digest points.** "`RHO` digested after periods 1, 2, 16 and in full at `L = 4`". `L = 4` leaves the grid in M6. **Write**
   "in full at the smallest `L`". Add a scratch digest (FNV-1a over `T1 .. T1 + 3 n^2 x 16` after period 1) so that XK-P6 and an
   `A2`-only fault show directly. Measured: under XK-P6, 2,650 of 10,752 `A2` parts differ.
9. **Where the build step sits.** "One certified step after lane R's letter." Lane R's letter waits on step 6 (XR3(1) rows) and
   step 7 (campaign 131's referee stage bound by digest), neither finished. **Write** whether `sxr_kread` may be built and certified
   before the letter, and how its outcome composes: lane R (c) with `kread` (a) is not possible, since XK4 needs a certified device
   lane.
10. **Scheduler values.** The literal command has `<GB>` and `<s>`. **Write** the values: Node gates `--peak 2`, the referee's
    `pinr` stage `k` `--peak 4`, `--timeout 7200`. Name `gate_s1x/gpu_run.sh bit` as the device wrapper (it holds the lock, the 75 C
    start and the 83 C stop the draft states).
11. **Who runs `kraus`'s refusal checks.** The host calls `kraus` "at every distinct `(sigma2, h)`". In kernel mode that needs the
    kernel-mode `A` and `e`. **Write** that `pinr` stage `k` does it, and that a refusal stops the script with a printed line.

---

## Where the two drafts disagree (S1X amendment 5 against ONE-READ-1 amendment 2, section 5)

1. **The comparison G4-op needs is not a gate in amendment 5.** Amendment 2 (d2) bounds the operator form against the instrument
   (`E_R = 256 u`). Amendment 5 certifies `kread` against its own referee and its own platform mode, never against `sxr_read`. M8's
   XK6 closes this, and it is the bar G4-op uses on the tier: kernel `kread` against kernel `sxr_read`, the same `PHI` and weight bits,
   `e_first` from `E_R` through `rate_fit` and the Richardson combination. Against the banked value: `e_first + e_row` (amendment 4)
   `+ 5e-8`. Amendment 2 does not yet say which bar G4-op carries on the kernel. It should, in those words.
2. **Amendment 2's (d2) derivation has a wrong intermediate, with a safe total.** It takes `| |P| |_2 = (sum |phi_i|)^2 = 24`. That is
   the sum of `|P|`'s entries. Since `|P| = |phi||phi|^T` with `| |phi| | = 1`, `| |P| |_2 = 1`. It then gives `| |K1| |_2 <= 2.09` and a
   `K1` term of `0.26 gamma`. Those two do not agree with each other: `2.09` would give `8.7 gamma`. With the right norm the terms are
   `2 gamma (1 + c0 sigma^2)^2 = 2.015 gamma` and `2 gamma s1^2 sigma^2 = 0.015 gamma`, `200 u` in all at `n = 48`,
   `h = 2/512`. The stated `256 u` still covers it. **Correct the text and keep the bar.**
3. **Amendment 2 (d1) cites G0 (iii)'s `1e-15` as floor 4's evidence.** That bar was met at `L = 2 .. 4` on the referee. It is not
   derived for larger blocks. Measured (stand-in, one application, drawn mixed states): `|kread - Block::read|` reaches `8.1 u` at
   `L = 8` and `11.7 u` at `L = 16`, while `1e-15 = 9.0 u`. G0 stays on the referee at its own `L` (amendment 2's table says so). Do not
   carry its `1e-15` to lane R.
4. **Amendment 2 (d2) says the host writes the weights "from the referee's `kraus` expressions".** M3 shows these are the
   instrument's `c` and `sqrt(2p)` in every bit for `h <= ln 2`. Both files should say it: on lane R, G4-op against G4 differs only in
   operation order, which is what (d2)'s `E_R` bounds.
5. **Agreed:** G4 (`Block::read`) on `sxr_read`; G4-op on `sxr_kread`, read on the referee until it is certified; `sxr_kread`'s
   signature; the which-form table row.

---

## Gates: can each fail, and is any decided by construction

| gate | can fail | by construction | bar derived |
|---|---|---|---|
| XK0 | yes (any earlier pin byte changed) | no | EXACT |
| XK1 | yes (XK-P1, XK-P8; P2, P3, P4 as replaced) | no | EXACT |
| XK2 | no | **yes** (platform `kread` is `apply(kraus)`) | EXACT |
| XK3 | yes, only through `PHI`/`exp` changes of size `1e-9`+ | no | **no**: XR2 (b)'s expected bar (S1) |
| XK4 | yes (XK-P6: 48 of 48 records) | no | EXACT |
| XK5 | yes (XK-P7) | no | regime |
| XK6 (proposed) | yes (XK-P1) | no | yes, `E_R(n, h)` |

No script in section 4 touches ONE-READ-1's staked point: `L` avoids 12, `d = +1`, place 1, and `h` is off `{1, 2, 4, 16}/512` and off
their halves. That holds also with M6's grid.

## Plants: landings (stand-in, 48 records, `RHO` parts at periods 1, 2, 16 unless stated)

| plant | as drafted | landing | as replaced | landing |
|---|---|---|---|---|
| XK-P1 `+c0` | XK1 | 343,755 of 480,384; 48 of 48 | unchanged | |
| XK-P2 `K1` for `K1^dag` | XK1 | **0; 0 of 48** | `dag` without conj | 477,845; 48 of 48 |
| XK-P3 skip dropped | XK1 | **0; 0 of 48** | fragment `K0 RHO` in falling `k` | 269,837; 48 of 48 |
| XK-P4 instrument's `c0` | XK2 | **identical bits for all `h <= ln 2`** | host weights of `h/2`, XK1 | `1.76e-4` after one period |
| XK-P5 `C1` `1e-12` | XK3 | **`1.85e-2` of the bar** | drop, or `C1` `1e-8` | about 27 times (from `1e-9`: `2.75`) |
| XK-P6 device `A A` falling `k` | XK4 | 194,831; 48 of 48 (`A2`: 2,650 of 10,752) | unchanged | |
| XK-P7 import, `memory.grow` | XK5 | by inspection | unchanged | |
| XK-P8 `Y` over `RHO` first | XK1 | 480,167; 48 of 48 | unchanged | |

## The draft's open choice (host weights or host Kraus matrices)

Keep the weights. M3 shows the host's weights are the instrument's own `c` and `sqrt(2p)` in bits, so the host computes nothing the
kernel's `sxr_read` does not already compute. Writing `K0` and `K1` whole would move the `A`, `A2` and scale arithmetic into the
host, out of the kernel and out of XK1's sight. One more option: `sxr_kread(sigma2, h)` with the kernel forming
`c0 = 1 - sqrt(1 - tp)` and `s1 = sqrt(tp)` from its own `$a_exp`, as `sxr_read` does. By M3 these are `kraus`'s bits. That removes
S3's pair check and M3's host-weight plant. It is the lead's choice; the draft records that the weights were asked for.
