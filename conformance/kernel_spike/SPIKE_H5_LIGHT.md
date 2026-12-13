# Spike: HAND-5 light's lines on the CPU (heavy run 1)

2026-12-13. Branch `kernel/final-spike`, worktree `wt-spike`. Measure, design, report: nothing certified was changed.
Every experiment lives in `engine/kernel/spike/h5_light/`; `kernel_h5.wasm`, `pins_hand5.json`, `src/` and `h5/` are
untouched. No GPU job was run. No value of an integral was printed or read: every driver line was `--cost-only`
(`re_bits=HIDDEN`), and every pointwise check counts differing bit patterns against the pins or against `base.wasm`.

**The result.** Three bit-preserving changes to `e0_hand5.wat` make the kernel **3.06 times faster on the scalar field
(32.2 to 10.5 microseconds a call) and 2.09 times faster on a link (39.6 to 19.0)**, green on `gate_hand5.mjs` (16,384
points, 72 special, 14 refusals, 64 box rules, 0 differing) and on `plants_hand5`'s plant set. In the driver the
optimised kernel takes the same line with the same counts in 126 s against the certified kernel's 361 s. The
quadrature, not the kernel, sets the size of the run: the exterior's rule points go as `(tol / q^2)^-0.64` at the
tightest tolerance measured and steepen, which puts the 108 lines at `T = 1e-10` and `T2 = 1e-9` at about `0.9e12` to
`1.5e12` kernel calls (section 4).

## 0. How things were measured

- **Builds.** `build_variant.sh <e0.wat> <out.wasm> [d0.wat]` concatenates the fragments in `build_h5.sh`'s order; with
  the unmodified `e0` it reproduces `kernel_h5.wasm` byte for byte (`sha256 300e3425...`). Every build and run went
  through `grace-sched run --owner holon ... --priority low -- nice -n 19`, at most 4 threads.
- **Timing.** `benchmulti.mjs` loads every variant into one node 20 process and times them round robin, 60 to 80
  batches of 400 calls each, and keeps each variant's fastest batch; that is robust to the machine's load (15 to 19 on
  32 logical CPUs during the spike, an i9-13900HX with 8 performance and 16 efficiency cores). The points are uniform
  `k` in `[-pi, pi]^3`, `lam = 1`, `q = 0.035` on axis 0, `plants = 0`. The same run compares every variant's output
  bits with the first's on 3,200 points (6,400 `f64`). The ratios are the numbers to carry; absolute microseconds
  move by up to 1.5 times with the load (the certified kernel read 32 to 36 microseconds scalar and 40 to 61 link
  across runs, the lead's earlier 27).
- **Profiles.** `node --cpu-prof` at a 50-microsecond interval (`profsum.mjs`: self and inclusive share by WebAssembly
  function), and early-return variants (`st_*_s1 .. s8`) that stop `$h5_eval_impl` at each section boundary.

## 1. Where the time goes

Early-return variants, microseconds a call, base kernel (field 0 / field 2), the same run:

| part (SPEC_HAND5) | base f0 | base f2 | optimised f0 | optimised f2 |
|---|---|---|---|---|
| refusal tests and constants | 0.05 | 0.06 | 0.05 | 0.06 |
| masses (3.3, `m`, `m1`, `m2`) | 0.97 | 1.47 | 0.96 | 1.47 |
| parts of list 0 at `(q, k)` (3.1) | 3.13 | 5.57 | 3.07 | 5.57 |
| parts of list 1 at `(-q, -k)` (3.1) | 3.07 | 6.33 | 3.12 | 6.03 |
| partner's vertices and the `D` blocks (3.2) | 0.41 | 0.38 | 0.53 | 0.73 |
| `E` and its vertices (3.4) | 0.40 | 1.77 | 0.38 | 1.65 |
| the 4 by 4 products, `V2`, `OUT`, `BACK` (3.5) | **19.22** | **19.71** | 0.38 | 1.90 |
| `filled` (twice more), the traces (3.6, 3.7) | 5.15 | 5.84 | 1.90 | 2.00 |
| **total** | **32.41** | **41.30** | **10.38** | **19.41** |

The profile says the same from the inside: in the base kernel `$h5_mul4` with its `$l1_cmul` and `$h5_e` calls is 54 %
(scalar) and 48 % (link) of all samples; `$h5_parts` is 19 % and 30 %. In the optimised kernel `$h5_parts` is 57 % and
60 %; inside it `$h1_pol_d2` is 14 % (scalar, `$h1_phi_d2`) and 27.5 % (link, `$h1_contact_pair`), the prefix chains
(`fill_sc`, `expand_sc`, `prefixes`, `suffixes`) about 26 % and 20 %, the vertices 11 % and 8 %; `$l1_sincos` is 9 %
and 12 % of the whole call. `$h1_load_list`, run twice a call because the two parts alternate lists, is 0.6 % to 1.6 %.

## 2. Bit-preserving optimisations, measured

Each was built on a copy (`e0_v_*.wat`), passed `gate_hand5.mjs` (0 differing on 16,384 + 72 + 14 + 64) and its
plants run (`gate_hand5.mjs --plants`: P-W2, P-W3, P-W5, P-W8, P-W10 caught, REV equal), and matched `base.wasm` on
every bench point.

| variant | what | scalar | link |
|---|---|---|---|
| `v_inl` | `$h5_mul4` straight-line: no `$h5_e` or `$l1_cmul` calls, `l1_cmul`'s two lines written in place, the same adds in the same order | **2.16x** | **1.79x** |
| `v_ede` | every `mul3` of section 3.5 is `E D E` (a `cs4`-pattern matrix, a block-diagonal, a `cs4`-pattern matrix); `$h5_ede` forms `(E D)_ij` from its one nonzero term and `((E D) F)_ij` from its two, from `+0.0` in ascending `l` | 2.02x | 1.67x |
| `v_skip0` | field 0: `E2k`, `Eo`, `Eb` are `ZERO4`; the 16 terms that carry them are dropped, 5 of 21 `mul3` remain | 1.71x | 1.00x |
| `v_tr` | the last product of each trace forms only its diagonal; `PF0 BACK[0]` formed once for g = 0's two traces | 1.02x | 1.04x |
| `v_all_noskip` | `v_inl` + `v_ede` + `v_tr` | 2.73x | 2.08x |
| **`v_all`** | all four | **3.06x** | **2.09x** |
| `v_all_cp` | `v_all` + prefix-shared chains in a copy of `d0_hand1.wat` (`d0_cp.wat`) | 3.24x | 2.17x |

Why the dropped terms keep the bits: a product with a factor that is `+-0.0` and a finite other factor is `+-0.0`, and
`mul4`'s accumulator starts at `+0.0` and is never `-0.0` (in round to nearest a sum is `-0.0` only when both addends
are), so adding a `+-0.0` leaves it unchanged; every entry of a product is such an accumulator, so a sum of products is
never `-0.0` either, and adding a matrix of `+0.0` (field 0's dropped terms) leaves `V2`, `OUT`, `BACK` unchanged. It
holds while every value is finite, which the driver already requires of every output; the gate checked it on every
pinned point. `E` stays in the `cs4` pattern through `sc4` (the zeros may become `-0.0`; they are never read) and
through `E2k`'s sums.

`d0_cp.wat` builds `$h1_contact_pair`'s and `$h1_phi_d2`'s chains from one running prefix per `(s, sign)`, keeps each
chain and adds them in the certified `(j, sign)` order. It is green on HAND-1's own gates rebuilt on it
(`gate_hand1.mjs` and its plants, `gate_hand1_read.mjs`: STAGE A2 GATE GREEN) and on HAND-5's, and gains 2 % to 4 %,
within the noise: the chains' cost is in their tails, which no two chains share. It needs 704 bytes of page 499
(`0x1F37000`, unused by every fragment).

Measured on the other entries, `v_all_cp` against base: the link's three calls at one `k` (`D`'s shape, no sharing
yet) **2.12x**; `h5_eval_box64` on a link **2.41x**.

Candidates measured or derived and not built:

- **Shared sin and cos between the lists.** `$l1_sincos(-x)` is `(-sin x, cos x)` bit for bit on 2,000,000 arguments
  in `(-64, 64)` (`sinsym.mjs` on an export of the routine, 0 differing), so list 1's step caches at `-k` can be had
  from list 0's by sign flips. The gain is bounded by `fill_sc`'s share of list 1, about 2 %.
- **Caching both lists' tables.** At most `$h1_load_list`'s 0.6 % to 1.6 %.
- **The 64-point box sharing per-axis sin and cos.** In the 4 by 4 by 4 grid axis 0 changes every 16 points and axis 1
  every 4; the per-axis `sincos` (step caches, `turn_g`, `m1`, `m2`, the contact's steps) is most of the 9 % to 12 %,
  so the gain is at most about 5 % of a box, and boxes are only the exterior's untouched part.
- **A three-call entry for a link's `D(k) = (f(k;q) + f(k;-q)) / 2 - f(k;0)`** (derived from section 1's table, on
  `v_all`'s 19.4 microseconds). At `-q` every per-`g` quantity is the `+q` call's with `g` swapped, bit for bit:
  `qs'[0] = 1.0 * (-q)` and `qs[1] = -1.0 * q` are the same bits, so `k + qs'[g]`, every walk, prefix and mass at
  `k +- q`, `filled`, `Eq`, `Eo`, `Eb`, every vertex, `OUT[g]` and `BACK[g]` and the traces with `PE` repeat; what
  changes is the order of `V2`'s and `E2k`'s sums over `g`, the contact sum's order over its two signs (the chains
  themselves repeat), and one new trace (`PFq` at the other `g`). The `-q` call then costs about 2 microseconds if the
  contact's chains are cached, about 10.5 if only the parts' outputs are. At `q = 0` every momentum is `k`
  (`k + (+-0.0) = k` unless a component of `k` is `-0.0`: a bit test decides, as `h5_parts` already does for the back
  vertex), so walks, masses, `filled` and `E(k)` repeat, the contact's two signs are one chain set, and the vertices
  and products are new: about 7 microseconds. A link's `D` then costs about 28.5 microseconds against 58 (three
  `v_all` calls), **2.0x on top of `v_all`, 4.3x against three certified calls**. Every value reused is a value with
  the same operands' bits, which is SPEC_HAND5's permitted reuse; the new entry is a new export and needs its own pins.

## 3. Optimisations that change bits, ranked by gain

1. **The partner's parts from the thing's.** `beat_rev_list` at `-k` is `beat_list`'s steps in reverse order at `-c`,
   and each step at `-c` is the adjoint of the step at `c`, so its walk is `walk(0, k)^dagger` up to association.
   Building list 1's parts from list 0's would save about half of `$h5_parts`, about 30 % of the optimised call. Bits
   change (the products are associated the other way). One concern, once: P-W8 plants exactly this construction for
   the scalar's vertices (`outM = adj(backT)`), so before any such amendment the identity must be checked on the
   vertices and on `d2`, not assumed; if it held mathematically P-W8 would differ only in rounding. Re-certify:
   SPEC_HAND5 amendment, the referee `hand5.rs`, new `pins_hand5.json`, the plants (P-W8 redefined), G-W1 and G-W6's
   checks, the drivers' gates G-DW and G-DWa.
2. **`E D E` in closed form.** `E = c 1 + s (-i tau_x)` makes `E D F` four scaled block copies of `D`; about half of
   `$h5_ede`'s multiplies. Gain at most the products' 0.4 / 1.9 microseconds, under 10 % of a link call.
3. **Traces as `sum_ij P_ij Q_ji` of two products.** Saves one 4 by 4 product per trace; at most 0.5 microseconds.
4. FMA, SIMD and other widths are outside the regime and are not ranked.

Each of 2 and 3 needs the same re-certification as 1 for its section.

## 4. The quadrature: counts, law and forecast

Cost-only lines on `v_all_cp.wasm`, 4 threads, `max_evals 4e8`, `timeout 900`, `lam = 1`, `plants = 0`, axis 0
(`cost/batch1.txt`, `cost/batch2.txt`). The certified kernel and `v_all_cp` give identical counts on the check line
(scalar, `q = 0.035`, `tol = 1e-4`: 21,825,536 rule points, 21,274,432 calls, every part equal; 361.1 s against 126.3 s).
Counts are in millions of rule points; no line was capped (`capped=0` throughout).

| field | q | tol | `r = tol / q^2` | ext | cube | shell | total | calls | s |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0.00625 | 1e-4 | 2.56 | 1.36 | 12.11 | 4.98 | 18.45 | 18.38 | 83 |
| 0 | 0.00625 | 1e-5 | 0.256 | 3.78 | 12.11 | 5.01 | 20.90 | 20.51 | 80 |
| 0 | 0.035 | 1e-4 | 0.0816 | 5.47 | 12.11 | 4.24 | 21.83 | 21.27 | 126 |
| 0 | 0.0125 | 1e-5 | 0.064 | 6.18 | 12.11 | 4.71 | 22.99 | 22.43 | 80 |
| 0 | 0.00625 | 1e-6 | 0.0256 | 9.13 | 12.11 | 5.55 | 26.79 | 25.88 | 106 |
| 0 | 0.035 | 1e-5 | 0.00816 | 13.53 | 12.11 | 5.28 | 30.92 | 29.49 | 118 |
| 0 | 0.00625 | 3.189e-7 | 0.00816 | 13.78 | 12.11 | 6.73 | 32.62 | 31.15 | 81 |
| 0 | 0.035 | 1e-6 | 8.16e-4 | 30.49 | 12.11 | 11.57 | 54.17 | 51.57 | 223 |
| 0 | 0.035 | 1e-7 | 8.16e-5 | 132.22 | 12.63 | 25.56 | 170.41 | 159.73 | 446 |
| 0 | 0.035 | 3e-8 | 2.45e-5 | — | — | — | timeout at 900 s, no line | | |
| 2 | 0.035 | 1e-4 | 0.0816 | 4.98 | 12.11 | 4.05 | 21.14 | 61.83 | 462 |
| 2 | 0.035 | 1e-5 | 0.00816 | 13.39 | 12.11 | 4.90 | 30.39 | 87.20 | 496 |
| 2 | 0.00625 | 1e-5 | 0.256 | 2.80 | 12.11 | 5.01 | 19.92 | 59.07 | 419 |
| 2, `--i0` | — | 1e-5 | — | 30.98 | 9.92 | — | 40.90 | 40.90 | 332 |
| 2, `--i0` | — | 1e-6 | — | 81.99 | 30.27 | — | 112.25 | 112.25 | 772 |

What the counts show:

- **The exterior is a function of `r = tol / q^2` alone.** At `r = 0.00816` the scalar's exterior is 13.53M at
  `q = 0.035` and 13.78M at `q = 0.00625` (2 % apart): the integrand goes as `q^2` and the tolerance is absolute, so
  the smaller `q` is the cheaper line at the same `tol`. Its local exponent `d log(ext) / d log(1/r)` is 0.44, 0.38,
  0.34, 0.35 down to `r = 8e-4`, then **0.64** from `8.16e-4` to `8.16e-5`; the timeout at `r = 2.45e-5` (more than
  about 340M points in 900 s at the previous line's rate) makes the next half decade at least 0.69. It steepens.
- **The small cubes sit at their floor**, 12,109,824 points (the minimum depth over 108 centres), at every line to
  `tol = 1e-6`; at `1e-7` they start to move (12.63M). **The shells** go as `r^-0.34` once off their floor of about 5M.
- **A link costs a scalar's points** (30.39M against 30.92M at `q = 0.035`, `1e-5`) at 2.85 to 2.97 calls a point.
- **`I0`** (36 centres, no shells) goes as `tol^-0.44` over its one decade (exterior 0.42, cubes 0.48), the same as
  HAND-1's third driver (`tol^-0.41` from `5.9e-7` to `1.875e-8` on `beat_list`, 576M to 2,373,752,832).

**The forecast.** Law: exterior `= 132.2M (r / 8.16e-5)^-s` with `s = 0.64` (the last measured decade) as the low end
and `s = 0.70` (the timeout's bound) as the high end; shells `25.6M (r / 8.16e-5)^-0.345`; cubes at most a few
hundred million a line. Each link's `ID` at `3 T / 4` costs `(4/3)^s = 1.20` times its scalar. `I0` at `T / 4 = 2.5e-11`
from `112.25M` at `1e-6` with `tol^-0.44` (low) and `tol^-0.64` (high, if it steepens as the exterior did).

| set | rule points | kernel calls |
|---|---|---|
| scalar, 3 axes x 6 q at `T = 1e-10` (exterior per axis: 11.0, 7.2, 4.6, 3.0, 1.9, 1.2 e9 from `q = 0.035` down at `s = 0.64`) | 0.09e12 to 0.13e12 | the same |
| scalar at `T2 = 1e-9` | 0.02e12 to 0.026e12 | the same |
| links (2 per axis), `ID` at `3T/4` and `3T2/4` | 0.27e12 to 0.37e12 | 0.77e12 to 1.08e12 |
| `I0` for the 3 link fields at `2.5e-11` | 0.035e12 to 0.29e12 | the same |
| **the 108 lines with their `I0`** | **0.41e12 to 0.82e12** | **0.92e12 to 1.52e12** |
| G-W6's 54 lines at `T` with `plants = 0x10` | 0.31e12 to 0.44e12 | 0.72e12 to 1.03e12 |

About two thirds of the points are in the `q = 0.035` and `0.025` lines' exteriors (their `r` is smallest). HAND-1's
stage 1 took about `3e10` evaluations; this read is 30 to 50 times that. At the rates measured in the driver on this
loaded machine (the optimised kernel: 23.7 microseconds a scalar call and about 30 a link call per thread; the
certified: 68 a scalar call), `1e12` calls is `2.4e7` to `3.0e7` thread-seconds optimised, `6.8e7` certified.

One run would pin the law: the scalar at `q = 0.035`, `tol = 3e-8` and `1e-8`, cost-only, with a limit past 900 s
(`max_evals 2e9`); it reads the exterior's exponent where the forecast extrapolates and whether `EXT_MAX_DEPTH = 22`
starts to cap boxes (no line has capped one yet).

## 5. A GPU path for HAND-5 (design only, no GPU job run)

How HAND-1's native point is built and certified (branch `hand1/kernel-lane`, `bbf4cc84`; `KERNEL_B_LOG.md` step B5):
`gpu/translate.mjs` translates the certified `kernel.wasm` mechanically to CUDA (`build/l2dev.cuh`, every WebAssembly
`f64` instruction one inline-PTX `add.rn.f64` / `mul.rn.f64` / ... on a fresh temporary, the kernel's tables as
`__constant__` bits); `gpu/hand1_native.cuh` is a hand-written native layout that calls the translated scalar routines
(`k_l1_sincos`, `k_b2_expi`, `k_l1_cmul`, ...), keeps temporaries in registers and the step and prefix arrays in the
thread's `Ctx.W` words (1,152 words); `hand1_gpu.cu` runs one thread a point from a binary item file. Built with
`nvcc -O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false -fno-fast-math -ffp-contract=off`.
`gate_hand1_gpu.mjs` checks the regime (0 CUDA math API names, 0 `fma`, every `f64` op `.rn`, 0 spills; 2,200 ops
audited) and then the device's two `f64` against `pins_hand1.json` bit for bit: 65,536 points, 40 special, 12
refusals, 0 differing. Rate: 5.2 to 7.1 million points a second on `beat_list` (`SPEC_HAND1_DRIVE_AMEND5.md`). It is a
point certificate: no driver uses it.

What a HAND-5 native point needs:

1. **The same `f64` regime and flags**, `l2rt.cuh`'s primitives, and the translator run on `kernel_h5.wasm` (its
   memory map extended to page 500, `0x1F40000`).
2. **The operation order of SPEC_HAND5 section 3 with the spike's reuses**, in registers where they fit: an `E` matrix
   is two complex numbers (its diagonal value and its off-diagonal value; `sc4` and `E2k`'s sums keep each of the four
   diagonal entries, and each of the four off-diagonal ones, identical in bits), a `D` matrix is two 2 by 2 blocks,
   `$h5_ede` runs in registers, and only the accumulators `V2`, `OUT[g]`, `BACK[g]` (five 4 by 4, 160 doubles) and
   `PF0`, `PFq` live in `Ctx.W`. The parts reuse `hand1_native.cuh`'s chains for both lists.
3. **The certificate**: a `gate_hand5_gpu.mjs` that is `gate_hand1_gpu.mjs`'s regime audit plus `pins_hand5.json`'s
   16,384 points, 72 special, 14 refusals and 64 box rules bit for bit, and the plant set's 72 points under each plant
   bit (P-W2 to P-W10 caught on the device). Then a twin check off the staked point: a driver line at `lam = 0.3`
   with the device as its point evaluator against the CPU kernel's line, every bit pattern and count equal.
4. **A driver that batches without changing a sum.** The third driver is a depth-first adaptive stack. The device
   form evaluates the 8 children's 512 points of many boxes at once (breadth first, 10^5 to 10^6 points a launch);
   each box's 64-point sum is formed in the binding `(i, j, k)` order (on the device, one thread a box, or on the host
   from the returned points), and the host replays the stack's accept-or-split decisions and its `acc` sums in the
   depth-first order. The integral's bits are then the CPU driver's. That needs an amendment of the driver spec and
   its own twin gate.
5. **Rate.** By cost per point the optimised HAND-5 point is 0.9 (scalar) to 1.6 (link) HAND-1 points on the CPU; on
   a device whose `f64` rate bounds the point, about 3 to 6 million scalar points and 2 to 4 million link calls a
   second are to be expected and are to be measured by the certificate run.

## 6. One final kernel: what consolidation needs

- **Pages.** One module of 501 pages: the certified lanes on pages up to 498, HAND-1 on page 499 (with the 704 bytes at
  `0x1F37000` if `d0_cp` is taken), HAND-5 on page 500. Every earlier gate (`gate.mjs` to `gate4`, `gatel1`,
  `gate_hand1`, `gate_hand1_read`, `gate_hand5`, the drivers' gates) checks its pages are untouched and reads `501`.
- **Shared routines.** HAND-5 calls HAND-1's `$h1_*` (lists, steps, chains, vertices, contact, `turn_g`, `vs`) and L1's
  `$l1_sincos`, `$l1_cmul`, `$l1_m*`. A change to a shared routine is gated on both lanes at once, as `d0_cp` was here.
- **Exports.** `h1_*` and `h5_*` as now, plus the new `h5_eval_d3` (a link's `D` at one `k`) and `h5_box64_d3` (the
  box rule of `D`), with pins of their own.
- **Digest.** The committed `kernel.wasm` (`3694277f...`, last committed at `a16d6d74`) is not the build of today's
  `src/` (`519ce282...`): `src/d0_hand1.wat` changed after it (stage A2, `878f8229`). `kernel_h5.wasm` is the build of
  today's `src/` plus `h5/`. The final kernel's digest is taken from one build of one fragment set, and every gate is
  run on that one file.

## 7. Tasks, in order

1. Fold `v_all`'s three changes (`$h5_mul4` straight-line, `$h5_ede`, field 0's skip, the diagonal traces) into
   `h5/e0_hand5.wat` with an amendment that states them as permitted reuse, committed alone; rebuild; `gate_hand5.mjs`
   and `plants_hand5.sh` green; record the new digest.
2. Re-run gate G-DW's twin cases on the new binary (the counts and bits of the lines must be the old binary's).
3. The cost run of section 4: the scalar at `q = 0.035`, `tol = 3e-8` and `1e-8`, cost-only, `max_evals 2e9`; refit the
   exterior's exponent; set every line's cap and limit from it as `SPEC_HAND5_DRIVE` section 3 requires.
4. Specify `h5_eval_d3` and `h5_box64_d3` (the three-call `D` with the reuses of section 2), committed alone; build;
   pins from the referee; gate; switch the driver's link path to it and re-run G-DW.
5. Cache the contact's chains across the three calls inside `h5_eval_d3` (the `-q` call's chains are the `+q` call's).
6. Decide, with a check run, whether the adjoint identity of section 3, item 1 holds on the vertices and `d2`; only then
   stake its amendment.
7. The GPU: translator on `kernel_h5.wasm`, `hand5_native.cuh` (section 5), `gate_hand5_gpu.mjs`, the certificate run
   under `gpu.lock`.
8. The batched driver of section 5, item 4, its amendment, its twin gate.
9. Consolidate (section 6) into one module and one digest; every gate on it.

## Files

- `engine/kernel/spike/h5_light/`: `build_variant.sh`, `build_h1.sh`, `gate_all.sh`, `gate_cp.sh`, `build_stages.sh`,
  `bench.mjs`, `benchmulti.mjs`, `profsum.mjs`, `sinsym.mjs`, `cost_run.sh`; the variants `e0_v_*.wat`, `d0_cp.wat`
  and their `.wasm`; `cost/` (every cost-only line); `prof/` (the CPU profiles). The WAT variants were generated by
  scratch scripts kept outside the repository.
