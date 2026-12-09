# SPEC_S1X amendment 8: lane W, the baryo walk's lane, for RANK-JOIN-1 and FIRST-HEAT-3

DRAFT 2026-12-09, committed alone before its one blind review and before any code. On branch `kernel/lane-w`, from
`kernel/ripples-lanes` at `4978dce7` (the 950-page kernel with lanes M, R, C and D certified with the device, and TS at its
kernel letter). `SPEC_S1X.md` (`10ac1d5f`), amendments 1 to 7 and `SPEC_TS.md` with its rulings stand in every line this file does
not replace. **Nothing in it has been written, built or run. No read of RANK-JOIN-1 or FIRST-HEAT-3 has been taken.**

**Who uses it.** Two frozen stakes on `origin/main` name lane W as their kernel tier, "a fifth lane of S1X, added by an amendment
committed alone before its build, GPU-native, with `holon-baryo`'s `walk.rs` and `two_sector.rs` as the bit referee":
- RANK-JOIN-1, `conformance/unify/RANK_JOIN1_STAKE.md` (frozen at `1d7329fc`, sha256 `26c3d009...`), section "Carrier,
  instrument and kernel tier" and gates G-PIN to G-ARITH: the walk's largest root `n*(K)` at the record's reader, `T*(K)`, the
  walk's upper bound `n_max(K)`, the crossing `K_x`.
- FIRST-HEAT-3, `conformance/omega/FIRST_HEAT3_STAKE.md` (frozen at `9889dcef`, sha256 `9a0e7476...`), arm A2 and gate G-A: the
  record's cell (three rungs of the fixed-duration ladder, the absolute net, Richardson) at `z_s = Z0` and at `z_s = z_first`.

Whichever stake binds lane W first, the other uses it unchanged. Each stake binds its reads to this lane by its own amendment,
committed alone after this file is frozen and before that stake's gates run. This contract fixes the lane, not the reads.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND,
M-FIRST-VIOLATION-ONLY, M-CONTROL-CANNOT-FAIL, M-STALE-INSTRUMENT, M-HOMOG, M-COND-PROBE.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Every plant of section 9 names the script it is read on (section 7) and the calls in which it
  is nonzero.
- **M-CONTROL-CANNOT-FAIL.** Each plant was checked on paper to change bits on its named script (section 9's last column). No plant
  is a commuted pair or a reordering of a pure function's repeated calls.
- **M-DEVICE-CLASS.** The device lane is held to the kernel's bits (XW6), never to a tolerance.
- **M-PROVENANCE-OVERREACH.** Each digest names the bytes of a file at a commit, measured by `git show <commit>:<path> | sha256sum`;
  it says nothing of which build ran. XW2 (0) reads that separately.
- **M-STALE-INSTRUMENT.** The instrument's commit and each banked record's commit are named beside each other (section 1).
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor (section 11).
- **M-LOOP-BLIND.** Contacted only by "loop" (program loops over frames, grid points and roots); no holonomy is read.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row, not the first.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path (`~/.local/bin`) and by "inside the leaf" (a status a WebAssembly function returns); nothing in the lane is placed in space and no probe is conditioned on a region.

witness: `step5_no_change_no_matter` (StraightLine.lean, with `one_frame_apart`; and Locks.lean `antiparticle_frame`). The
lane carries the two-sector walk whose sectors differ only by the order inside a frame; XW5's identity rows check the f64 shadow
of step 5 (the same order in both sectors gives a net of exactly `+-0`; a read that does not change, `kappa = 0` or `p` at an
edge, gives a net of exactly `+-0`). They prove nothing the spine does not; the spine is not re-tested here.

## 0. What lane W is, and what stays host arithmetic

The record's leptogenesis walk (two flavour sectors, `p = |<p|tau>|^2`, washout and read on; the lepton sector travel-then-read,
`Order::ER`, the antilepton read-then-travel, `Order::RE`) runs on frame tables of the fixed-duration ladder
`edges_tau(n_M, z_min, Z1)`. Lane W carries, on the kernel and on the device, bit for bit:

1. **the net walk** (`two_sector_ticks(t, p, kappa, ER, RE, true, true).net_per_decay`) on one frame table;
2. **the Richardson value** `A = SOURCE_SHARE x (2 f(top) - f(mid))`, `f = label x net` (`TauLadder::a_phys`, and
   `first_heat2.rs`'s `rich_on` value `a`, which is the same expression);
3. **the reader's grid**: `kappa_i = exp(ln(geomspace(lo, hi, ng)[i]))` and `A(kappa_i)` (`frame_join.rs` line 83 to 87);
4. **the fixed point** `n = rhs(n)`, `rhs(n) = ((scale x d) / eta) x |a_at(kappa_of_n(c, y, h, n))|`, every root of
   `fixed_points(rhs, nlo, nhi, npts)`, with `a_at` the grid's cubic Hermite interpolation in `ln kappa` and its two linear
   extensions (`frame_join.rs` `solve`, lines 37 to 61; `two_sector.rs` `kappa_of_n`, `interp_cubic`, `fixed_points`);
5. **the direct check** at each root (`a_direct = A(kappa(n*))` from two more walks; `n_direct = n_of_a(a_direct)`);
6. **the walk's upper bound** over the grid: `imax`, `|A|max`, `kappa* = exp(lnk[imax])`, `n_max = (d / eta) x |A|max`
   (`frame_join.rs` lines 89 to 91).

**What stays host arithmetic** (as `SPEC_TS.md` section 0 keeps it, and for the same reason): the source `g`, `W`, the edges and the
frame tables (`source`, `edges_tau`, `tick_data`, `decays_with`), and FIRST-HEAT-2's late-start source (`late_source`) are produced
by the frozen instrument in platform mode and written as the same bits to the referee and the kernel (section 6). Also host
arithmetic: every closed form a stake prints (`T* = epoch_temperature_gev(n*, g*)`, `N_pred`, `r`, `K_x`'s crossing function and
its bisection over `K`, `m~`, `K` from `washout_k`), FIRST-HEAT-2's Richardson order and error (`rich_on`'s `order`, `err`), every
bar, count and branch. The stakes' binding amendments name the host for each.

**Reuse.** The walk is TS's certified kind-0 walk leaf `$ts_walk_y` (`e0_two_sector.wat`, sha256 `6c437974...` at `4b32aa85`;
TS steps 3 to 6 certified, `TS_RESULTS.md`), called with lane W's own walk slot laid out in TS's header form (section 4). Its
travel and read (`$ts_travel`, `$ts_read` at kind 0, `$ts_tab`, `$ts_out_y`, `$ts_out_zero`) are reused unchanged. The kernel's
exponential is S4's `$a_exp` (`97_atom4.wat`, referee `atom4::exp_k`), and its logarithm is lane C's `$sx_ln` (`d6_corrx.wat`,
fdlibm's `__ieee754_log`, referee `ripples_c::ln_fdlibm`; XC0 green at amendment 7's step 2). Nothing in either is changed.

## 1. The bound sources

**The instrument**: the frozen crates of `SPEC_TS.md` section 1, `engine/kernel/frozen/two_sector1/` (crate 1 `closure`, crate 2
`baryo`), unchanged. Their `walk.rs` (`9ae7f46a...`), `two_sector.rs` (`51a78540...`) and `lib.rs` (`73f4bc99...`) are byte-equal to
`engine/crates/holon-baryo/src/` at this branch's base and at `origin/main` `13bad2a8`; their `frame.rs` (`4c4fd04a...`, last change
`ac05e4ee`) is byte-equal to `engine/crates/holon-closure/src/frame.rs`. `two_sector.rs` holds `TauLadder` (`new`, `a_banked`,
`a_phys`), `SOURCE_SHARE`, `kappa_of_n`, `interp_cubic`, `fixed_points`, `edges_tau`; `walk.rs` holds `geomspace`, `source`,
`tick_data`, `Order`, `Z0`, `Z1`, `NZ`.

**Added by this amendment, crate 4** `engine/kernel/frozen/baryo_walk1/`, its own `[workspace]`, listed in the engine's `exclude`, no
live path dependency, depending on crates 1 and 2 under their lib names:
- `examples/frame_join.rs` verbatim at `2e497157` (sha256 `6dde0e85...`; its last change, doc lines only, since `d760d5e1`).
  It printed `conformance/omega/FRAME_JOIN1_RUN.txt` at `d37bc2cd` (2026-11-30); between `d37bc2cd` and `2e497157` the file
  changed in its doc comments only, and `two_sector.rs` and `walk.rs` in added items and doc comments only (`SPEC_TS.md` section 1).
- `src/x_join.rs`: `frame_join.rs` lines 3 to 61 verbatim (`use`, `ETA_OBS`, `V`, `SIN2B`, `LADDER`, `BAND`, `Row`, `hh`, `Solved`,
  `solve`), then `pub fn` wrappers that only call `solve` and read `Solved`'s fields.
- `src/x_heat.rs`: `engine/crates/holon-baryo/examples/first_heat2.rs` at `origin/main` `13bad2a8`, the spans of `Start`,
  `start_index`, `late_source`, `z_s_of`, `n_eq` and `grid` and the constants they read, verbatim, then `pub fn` wrappers. The span
  line numbers and the file's sha256 are fixed in `DIGESTS` at step 1 from `git show 13bad2a8:<path>`; FIRST-HEAT-2's records
  `conformance/omega/first_heat2/RUN.txt` and `RUN_a2.txt` were printed by it (their commits are named in `DIGESTS`).

`DIGESTS` lists every file and span; XW2 (0) checks each against `git show <commit>:<path>`.

**The kernel's leaves reused**, at the base `4978dce7`: `e0_two_sector.wat` (`6c437974...`), `d6_corrx.wat` (`a9877689...`),
`97_atom4.wat` (`e67db0cf...`); referee `holon-kernel-ref/src/two_sector.rs` (`57521ac9...`), `atom4.rs` (`27fee28d...`),
`holon-unify/src/ripples_c.rs` (`1cd00b7e...`). The translator `crates/holon-gpu/s1x/translate.mjs` (`112cfc20...`) is used
unchanged; `build.sh` (`e8495858...`) gains one unit, `sxw` (section 8), and its output for every other unit stays byte for byte.

**The banked records** this lane reprints in platform mode (XW2 (b)): `conformance/omega/FRAME_JOIN1_RUN.txt` (`d37bc2cd`), every
line from `N_meas = ...` to `primary: ...` that the frozen example prints (the record holds no line beginning `===`; those lines
are filtered before the comparison, and the filter is the only edit); `conformance/omega/first_heat2/RUN.txt` lines 32 and 33
(G-D2's `A_th` at `a = 1` and `3.53`).

## 2. Numbers and the binding order

All arithmetic is `f64`, no fused multiply-add, IEEE `sqrt`, no `v128`, as `SPEC_S1X.md` section 1. **The binding order is the
source's**; Rust's left-to-right association holds (`a * b / c * d` is `((a * b) / c) * d`), and a unary minus on a literal is the
literal (`-3.0 * y` is `(-3.0) * y`). Where this file restates an expression and the bound source differs, the source binds.

**The closed list of kernel-mode differences** (everything else is the platform mode's, operation for operation):
- **(E)** `exp` is `$a_exp` / `exp_k` (`0.0` at or below `-708`; a trap above `709`);
- **(L)** `ln` is `$sx_ln` / `ln_fdlibm` (called only on `x` positive, finite and normal; anything else is refused before the call).

Platform mode is Rust's `f64::exp` and `f64::ln` (the host's libm; XW2 (0) records the glibc version).

**Every argument is in the leaves' domains.** `exp` is called on: `-om`, `(-0.5) * om`, `(-kappa) * w` (all `<= 0`, TS section
2.1); `la + (((lb - la) * i) / (n - 1))` with `la = ln(lo)`, `lb = ln(hi)`, `lo`, `hi` in `[1e-300, 1e300]`, so in
`[-690.8, 690.8]`; and `lnk[i]` (the same range). `ln` is called on `lo`, `hi`, `geomspace`'s values (all in `[1e-300, 1e300]`
up to one rounding, positive and normal) and on `kappa_of_n(c, y, h, n)` for `n` in `[nlo, nhi]`, which section 5 refuses unless
`kappa_of_n(nlo)` is at least `1e-300` and `kappa_of_n(nhi)` at most `1e300` (it is increasing in `n`).

### 2.1 The net walk (`two_sector_ticks`, as TS's `ts_net(2, 1)` at kind 0)

The walk slot `WS` holds TS's header form: `m` (i32 @0), `kind = 0` (@12), `washout = 1` (@16), `read = 1` (@20), `p` (f64 @32),
`kappa` (@40), `decays` (@56), `s2 = 2.0 * sqrt(p * (1.0 - p))` (@64), `c2 = (2.0 * p) - 1.0` (@72). `$ts_walk_y(WS, OM, SV, H, 2,
OUT0)` (ER, the lepton) then `$ts_walk_y(WS, OM, SV, H, 1, OUT1)` (RE, the antilepton); `net = (excess0 - excess1) / decays`,
`total = (excess0 + excess1) / decays`, stored at `OUT0 + 104` and `+ 112` (TS section 2.6). Every operation is TS's sections
2.2, 2.3 and 2.6 at kind 0.

### 2.2 The Richardson value (`TauLadder::a_phys` on three rungs; `rich_on`'s `a`)

For tables `1` (mid) and `2` (top) with labels `n1`, `n2` (the rung `n_M` the Richardson step uses; the stakes pass `64.0` and
`128.0`): `A = 0.5 * ((2.0 * (n2 * net2)) - (n1 * net1))`. `0.5` is `SOURCE_SHARE`. With `decays = 1.0` this is `rich_on`'s `a`
(`SOURCE_SHARE * r_top`, `r_top = 2.0 * f(2) - f(1)`) bit for bit.

### 2.3 The grid (`geomspace`, `frame_join.rs` lines 83 to 87)

`geomspace(a, b, n)`: `la = ln(a)`, `lb = ln(b)`; `v[i] = exp(la + (((lb - la) * f64(i)) / f64(n - 1)))` for `i` in `[0, n)`; then
`v[0] = a`, `v[n - 1] = b`. The grid: `LNK[i] = ln(v[i])` with `v = geomspace(lo, hi, ng)`; `KAP[i] = exp(LNK[i])`;
`A[i]` = section 2.2 at `kappa = KAP[i]`, with `NET1[i]`, `NET2[i]` kept.

### 2.4 The fixed point (`frame_join.rs` `solve`; `two_sector.rs` `kappa_of_n`, `interp_cubic`, `fixed_points`)

- `kappa_of_n(n) = ((c * y) * y) * sqrt(n / h)`.
- `n_of_a(a) = ((scale * d) / eta) * abs(a)`.
- `a_at(kap)`: `t = ln(kap)`; `lo = LNK[0]`, `hi = LNK[ng - 1]`. If `t < lo`: `(A[0] * kap) / exp(LNK[0])`. Else if `t > hi`:
  `(A[ng - 1] * exp(LNK[ng - 1])) / kap`. Else `interp_cubic(LNK, A, t)`.
- `interp_cubic(x, y, t)`: `j` = the number of `x[i] <= t` (`partition_point`), clamped to `[1, n - 1]`, minus 1;
  `hh = x[j + 1] - x[j]`; `u = (t - x[j]) / hh`; `der(0) = (((-3.0) * y[0]) + (4.0 * y[1]) - y[2]) / (x[2] - x[0])` (that is
  `((((-3.0) * y[0]) + (4.0 * y[1])) - y[2]) / ...`); `der(n - 1) = (((3.0 * y[n - 1]) - (4.0 * y[n - 2])) + y[n - 3]) /
  (x[n - 1] - x[n - 3])`; otherwise `der(i) = (y[i + 1] - y[i - 1]) / (x[i + 1] - x[i - 1])`. `m0 = der(j) * hh`,
  `m1 = der(j + 1) * hh`, `u2 = u * u`, `u3 = (u * u) * u`. The value is
  `((((((2.0 * u3) - (3.0 * u2)) + 1.0) * y[j]) + ((((u3 - (2.0 * u2)) + u) * m0))) + ((((-2.0) * u3) + (3.0 * u2)) * y[j + 1]))
  + ((u3 - u2) * m1)`.
- `rhs(n) = n_of_a(a_at(kappa_of_n(n)))`; `f(n) = n - rhs(n)`.
- `fixed_points(nlo, nhi, npts)`: `g = geomspace(nlo, nhi, npts)` (2.3's rule). For each window `(a, b) = (g[i], g[i + 1])`,
  `i` rising: `fa = f(a)`, `fb = f(b)`. If `fa == 0.0`, `a` is a root. Else if `(fa * fb) < 0.0`: up to 200 times, `mm =
  sqrt(a * b)`, `fm = f(mm)`; if `(fa * fm) <= 0.0` then `b = mm`, else `a = mm`, `fa = fm`; stop when
  `abs((b / a) - 1.0) < 1e-12`; the root is `sqrt(a * b)`. `f` is a pure function of its argument, so the kernel evaluates it once
  per scan point and stores it in `FSCAN[i] = f(g[i])` (the instrument's second evaluation of the same point returns the same
  bits).
- **The direct check**, per root in rising order: `kr = kappa_of_n(n)`; `NETD1[r]`, `NETD2[r]` = the net walks on tables 1 and 2
  at `kr`; `a_direct` = section 2.2 on them; `n_direct = n_of_a(a_direct)`.

### 2.5 The upper bound (`frame_join.rs` lines 89 to 91)

`(imax, amax)` folded from `(0, 0.0)` over `i` rising: if `abs(A[i]) > amax` then `(i, abs(A[i]))`. `kstar = exp(LNK[imax])`;
`nmax = (d / eta) * amax`.

## 3. The units of work (the leaves the kernel and the device share)

Each is one leaf taking the region's base `$w` (on the kernel `$HEADW`; on the device the thread's slot) and returning an i32
status (`0` done, `1` refused inside the leaf):
- **unit WALK, `$sxw_walk($w)`**: section 2.1 on table `t` (header) at `(p, kappa)`; writes `WS`'s `OUT0` and `OUT1` and the header's
  `net`.
- **unit GRID, `$sxw_lnk($w)`**: section 2.3's `LNK` and `KAP` for `(ng, lo, hi)`.
- **unit SOLVE, `$sxw_solve($w)`**: `A[i]` from `NET1`, `NET2` and the labels (2.2); then 2.5; then 2.4's scan (`FSCAN`) and roots
  (`ROOTS[r].n`, `ROOTS[r].kappa`, `nroots`).
- **unit TAIL, `$sxw_tail($w)`**: per root, `a_direct` from `NETD1[r]`, `NETD2[r]` and the labels, and `n_direct`.

On the kernel the exports of section 5 call these leaves, and the walks of `sxw_grid` and `sxw_direct` are `$sxw_walk` on tables 1
and 2. On the device each unit is a launch (section 8). The decomposition changes no operation and no order: the kernel's
`sxw_grid` runs GRID, then WALK at each `KAP[i]` on table 1 then table 2 (`i` rising), and `sxw_solve` runs SOLVE.

## 4. Memory (offsets in bytes from `$HEADW`)

Pages 0 to 949 are taken (lanes M and R, TS 525 to 909, C 910 to 941, D 942 to 949). Pages 950 to 1077 are `SPEC_TRACE`'s
reservation and 1078 to 1205 lane GW's (`SPEC_GOLDWORM.md` on `origin/main`); neither has joined this branch. **Lane W's base is
`(global $HEADW i32 (i32.const 0x4B60000))`, page 1206.** Its region is `0x2420000` bytes, 578 pages, and the memory line becomes
**`(memory 1784 1784)`**. Joining lane W with TRACE or GW is a later amendment, of whichever joins second; TRACE's TR0 clause
"pages 963 and above all zero" is written for a kernel without lane W and is that amendment's to restate.

| offset | size | name |
|---|---|---|
| `0x0` | `0x100` | header. i32: `refusals` @0, `nroots` @4, `ng` @8, `imax` @12, `t` @16, `grid_ok` @20, `solve_ok` @24, `ok[3]` @28, 32, 36, `m[3]` @40, 44, 48, `npts` @52. f64: `p` @64, `kappa` @72, `lo` @80, `hi` @88, `decays[3]` @96, 104, 112, `label[3]` @120, 128, 136, `c` @144, `y` @152, `h` @160, `d` @168, `eta` @176, `scale` @184, `nlo` @192, `nhi` @200, `amax` @208, `kstar` @216, `nmax` @224, `net` @232 |
| `0x100` | `0x200` | `WS`, the walk slot in TS's form: its header `0x100`, `OUT0` at `WS + 0x100`, `OUT1` at `WS + 0x180` (16 f64 each, TS section 4) |
| `0x400` | `0x800` | `ROOTS[64]`: per root `n`, `kappa`, `a_direct`, `n_direct` (32 bytes) |
| `0xC00` | `0x400` | `NETD1[64]`, `NETD2[64]` |
| `0x1000` | `5 x 0x2000` | `LNK`, `KAP`, `NET1`, `NET2`, `A`, `NGMAX = 1024` f64 each (`0x1000`, `0x3000`, `0x5000`, `0x7000`, `0x9000`) |
| `0xB000` | `0x8000` | `FSCAN[4096]` |
| `0x20000` | `3 x 0xC00000` | the tables: table `t` at `0x20000 + t x 0xC00000`, `OM` at `+0`, `SV` at `+0x400000`, `H` at `+0x800000`, `MAXW = 2^19` frames each |

**Why `2^19` frames.** The largest table any reader uses is FIRST-HEAT-3's G-A plant, a rung built at `n_M = 256` from `Z0`:
`256 (60^2 - 0.01^2) / 2 = 460,799.99`, so `m = 460,800`. The stakes' own top rung is `128` (`230,400` frames). `2^19 = 524,288`.

## 5. Exports

Argument types: `t`, `m`, `ng`, `npts` and `which` are i32; everything else f64. **A refused call** adds 1 to `refusals` and
changes nothing else, with the exceptions named; it returns `0` from an i32 export or `-inf` (bits `0xFFF0000000000000`) from an
f64 export. No export returns a NaN.

| export | instrument | what |
|---|---|---|
| `sxw_init()` | | zeroes the header, `WS`, `ROOTS`, `NETD1`, `NETD2`, the grid arrays and `FSCAN`; the tables are not touched |
| `sxw_frames(t, m, decays, label) -> i32` | `Ticks` | declares that the host has written table `t`'s `OM`, `SV`, `H` for `m` frames. Refused where `t` is not in `[0, 2]`; `m` not in `[1, MAXW]`; `decays` or `label` not finite or not `> 0`, or `label > 2^20`; any of the first `m` entries of `OM` or `H` negative, not finite or above `1e300`; any of `SV` not finite or `abs(SV[k]) > 1e300`. A refused call sets `ok[t] = 0`. On success: `ok[t] = 1`, `m[t]`, `decays[t]`, `label[t]`; `grid_ok = solve_ok = 0` and `nroots = 0` (the tables under them changed) |
| `sxw_net(t, p, kappa) -> f64` | `two_sector_ticks(.., ER, RE, true, true).net_per_decay` | unit WALK on table `t`. Refused unless `ok[t]`; `p` in `[0, 1]`; `kappa` in `[0, 1e300]` |
| `sxw_aphys(p, kappa) -> f64` | `TauLadder::a_phys(p, kappa, ER, RE)` | WALK on tables 1 and 2, then section 2.2. Refused unless `ok[1]` and `ok[2]`; `p`, `kappa` as `sxw_net` |
| `sxw_grid(p, ng, lo, hi) -> i32` | `frame_join.rs` lines 83 to 87 | GRID, then WALK at each `KAP[i]` on tables 1 and 2 into `NET1[i]`, `NET2[i]`; then the `A[i]` of section 2.2. Refused unless `ok[1]`, `ok[2]`; `p` in `[0, 1]`; `ng` in `[4, NGMAX]`; `lo`, `hi` in `[1e-300, 1e300]` with `lo < hi`. Sets `grid_ok = 1`, `solve_ok = 0`; returns `ng` |
| `sxw_solve(c, y, h, d, eta, scale, nlo, nhi, npts) -> i32` | `solve`'s roots; lines 89 to 91 | unit SOLVE (with `A` already formed, its first step leaves `A` bit-identical). Refused unless `grid_ok`; `c`, `y`, `h`, `d`, `eta`, `scale` finite and in `(0, 1e300]`; `nlo`, `nhi` in `[1e-300, 1e300]` with `nlo < nhi`; `npts` in `[2, 4096]`; `kappa_of_n(nlo) >= 1e-300` and `kappa_of_n(nhi) <= 1e300`; and more than 64 roots refuses (`nroots = 0`, `ROOTS` cleared). Sets `solve_ok = 1`; returns `nroots` (which can be 0) |
| `sxw_direct(p) -> i32` | `solve`'s `a_direct`, `n_direct` | per root, WALK on tables 1 and 2 at `ROOTS[r].kappa` into `NETD1[r]`, `NETD2[r]`; then unit TAIL. Refused unless `solve_ok`, `ok[1]`, `ok[2]`, `p` in `[0, 1]`. Returns `nroots` |
| `sxw_rhs(n) -> f64` | `solve`'s `rhs` | `rhs(n)` with the header's parameters; refused unless `solve_ok` and `n` in `[nlo, nhi]` |
| `sxw_refusals() -> i32` | | |
| `sxw_base(which) -> i32` | | the byte address of: 0 header, 1 `WS`, 2 `ROOTS`, 3 `NETD1`, 4 `LNK`, 5 `KAP`, 6 `NET1`, 7 `NET2`, 8 `A`, 9 `FSCAN`, 10 to 12 table `0` to `2`; else refused |

The lane posts nothing to any ledger and writes no marks. A walk inside `sxw_grid`, `sxw_aphys` or `sxw_direct` cannot refuse
(kind 0 has no internal check), so those exports refuse only on their entry conditions.

## 6. The referee and the host

- **`holon-kernel-ref/src/walkw.rs`**: `pub struct W { mode: two_sector::Mode, .. }` with one method per export of section 5, its
  tables as `Vec<f64>`, its walks through `two_sector::Ts` at kind 0 in the same mode (`ts_frames`, `ts_params(p, kappa, 0.0, 0, 1,
  1)`, `ts_net(2, 1)`), and `geomspace`, `interp_cubic`, `kappa_of_n`, `fixed_points` and `a_at` transcribed from the bound sources
  with `exp` and `ln` taken from the mode: platform `f64::exp`, `f64::ln`; kernel `atom4::exp_k`, `ripples_c::ln_fdlibm`. No
  `mul_add`.
- **`examples/wframes.rs`**: writes each table as a binary file in TS's format (`m` as a little-endian u64, `decays`, then `OM`,
  `SV`, `H` as little-endian f64), built by the frozen `Ticks::new(&source(K), &edges_tau(n, z_min, Z1))` (crate 2) or by
  FIRST-HEAT-2's cell (`ticks_abs` on `late_source`, crate 4's `x_heat`), with the file's sha256 and FNV-1a 64 digest.
- **`examples/pinw.rs`** writes `engine/kernel/pinsw.json` and `pinsw.sha256` in kernel mode, and the call lists the device replays;
  **`examples/gatew_ref.rs`** runs XW2 and XW3.
- **The Node host** `engine/kernel/gatew.mjs` (XW1, XW4's module lines, XW5) loads a table file into table `t`'s three arrays byte
  for byte, calls the exports and reads the regions through `sxw_base`. It never forms a table or a walk state.

## 7. Scripts (`pinw.rs` and `gatew.mjs` run the same)

L1's generator, seed `0x5357_2026` (`"SW"`), restarted per script.

**Off every staked point.** RANK-JOIN-1 reads `K` on `[0.25, 4.04901]` (and `64.2`, G-PIN's plant), on rungs `32, 64, 128`, at
`p = 0.5`, with the reader `(c, y) = (4.83e-3, 0.535)` and its tan beta rows. FIRST-HEAT-3 reads `K = 2.864` at `kappa` in
`{0.03582, 0.1046}`. The scripts use none of these: `K` is drawn in `[5, 40]`, the ladders are `n_M` in `{2, 4, 8}` (labels the
same), `p` and `kappa` are drawn, and every reader parameter is drawn. One capacity table, `edges_tau(256)` at a drawn `K` in
`[5, 40]` (`460,800` frames), and one absolute table (`decays = 1.0`, `ticks_abs` on `late_source` at a drawn `K` in `[5, 40]` and
a drawn `z0` in `[0.02, 3]`, `N_i` drawn) are added.

- **w-tables:** four drawn `K`, each with the ladder `{2, 4, 8}`; the capacity table; the absolute table. Every `m`, `decays` and
  digest pinned.
- **w-net:** per table, 8 drawn `(p, kappa)` (`p` in `(0, 1)`, `kappa` in `(0, 4)`), plus `p = 0`, `p = 1` and `kappa = 0`; the
  return and both `OUT` records pinned in full.
- **w-aphys:** per drawn `K` (tables `1 = 4`, `2 = 8`), 8 drawn `(p, kappa)`.
- **w-grid:** per drawn `K`: `ng` in `{4, 7, 150, 1024}` at `(lo, hi)` drawn in `[1e-9, 1e-2] x [0.5, 20]`, and `ng = 150` at a
  second drawn pair; `LNK`, `KAP`, `NET1`, `NET2`, `A` digested and their first, middle and last entries pinned.
- **w-solve:** on each `ng = 150` grid, five drawn readers: `c` in `[1e-3, 1e-2]`, `y` in `[0.3, 0.8]`, `h` drawn in `[15, 30]`,
  `d` in `[5e-3, 1.2e-2]`, `eta` in `[3e-10, 9e-10]`, `scale` in `{1, 2}`; `(nlo, nhi, npts)` in `{(1, 1e9, 1200), (1, 1e9, 50),
  (10, 1e6, 2), drawn}`. At least one reader per grid has `kappa_of_n(nlo)` below `KAP[0]` and `kappa_of_n(nhi)` above
  `KAP[ng - 1]`, so both linear extensions and both end intervals of the cubic are evaluated in `FSCAN`. `FSCAN` digested, `nroots`
  and every `ROOTS` entry pinned; then `sxw_direct(p)` and every `ROOTS` entry again; `imax`, `amax`, `kstar`, `nmax`.
- **w-rhs:** `sxw_rhs` at 64 drawn `n` per solve, including `nlo`, `nhi` and the `n` whose `kappa_of_n` is each grid end.
- **w-refuse:** `sxw_frames` at `t = 3`, `m = 0`, `m = MAXW + 1`, `decays = 0`, `label = 0`, `label = 2^20 + 1`, an `OM` entry
  `-1`, an `H` entry NaN, an `SV` entry `+inf`, an `SV` entry `2e300`; `sxw_net` before `sxw_frames`, at `p = -0.1`, `1.1`, NaN,
  `kappa = -1`, `+inf`; `sxw_aphys` with table 1 missing; `sxw_grid` at `ng = 3`, `1025`, `lo = 0`, `lo = hi`, `hi = 2e300`;
  `sxw_solve` before `sxw_grid`, at `c = 0`, `eta = inf`, `npts = 1`, `4097`, `nlo = 0`, a `kappa_of_n(nlo)` below `1e-300`; **the 64-root cap**: after a valid `sxw_grid` (`ng = 150`), the host overwrites `NET1` with `+0` and `NET2[i]` with `0.0` at even `i` and `1e-3 / label[2]` at odd `i` (SOLVE re-forms `A` from them, so `A` alternates between `0` and `1e-3`), and calls `sxw_solve` with a drawn reader whose `kappa_of_n` maps `[nlo, nhi]` across the whole grid and whose `(scale d) / eta` puts every peak of `rhs` above `n`: at least 74 bumps, each crossing the diagonal twice, so more than 64 roots: refused, `nroots = 0`, `ROOTS` zeroed (the referee confirms the count in platform mode before the pins are frozen); `sxw_direct` before `sxw_solve`; `sxw_rhs` outside `[nlo, nhi]`; `sxw_base(13)`; **a valid
  `sxw_frames(1, ..)`, then an `H` entry set NaN, then a refused `sxw_frames(1, ..)`, then `sxw_aphys`: refused.** Returns,
  `refusals` and the header pinned.

## 8. The device lane

`crates/holon-gpu/s1x/sxw.cu`, built by `build.sh` as unit `sxw`: the four leaves translated from `d8_walkw.wat`'s text by
`translate.mjs --slot --slot-base 0x4B60000 --slot-bytes <n>`, with `<n>` = `0xC20000` for WALK (the header, `WS` and table 0) and
`0x20000` for GRID, SOLVE and TAIL (the header and the arrays). The loops over records, the copies and the launches are hand-written.
Every bit rule of `SPEC_S1X.md` section 5 and amendment 3 holds: `.rn` on every f64 operation, no `fma` or `mad` on floats, gather
only, control flow per record, the flags; `$a_exp`'s `EXP4` through the existing named read-only table row.

**Records.** A WALK record is a thread's whole slot input: the header fields `t = 0`, `p`, `kappa`, `m[0]`, `decays[0]`, `label[0]`,
`ok[0] = 1`, and table 0's `m` entries of `OM`, `SV`, `H`, written by the host into the thread's slot at the kernel's offsets. The
device runs WALK on table 0 only; any other `t` reaches past the slot and sets the flag. A GRID, SOLVE or TAIL record is the header
and the arrays the unit reads (`0x20000` bytes), one thread per record. The outputs are the slot regions the unit writes.

**The device's pins** are the kernel's records of the same units: every WALK the kernel's scripts make (inside `sxw_net`,
`sxw_aphys`, `sxw_grid`, `sxw_direct`), every GRID, SOLVE and TAIL call, input and output captured by `gatew.mjs` from the kernel's
memory. Launch shapes: blocks of 1, 64 and 256 (WALK; at `0xC20000` bytes a thread, at most 256 threads are resident in one launch),
grids of 1, 7 and the largest, records split over 1, 2 and 5 launches, twice.

**The audit of a production run on the device** (`SPEC_S1X.md` section 9, unchanged): every WALK record `r = s0 + 1009 i` and every
GRID, SOLVE and TAIL record is recomputed on the WebAssembly kernel and compared in bits; one difference voids the run.

## 9. Gates and plants

| gate | what | bar |
|---|---|---|
| XW1 | every pin of section 7 from the kernel equals `pinw.rs`'s (kernel mode) | EXACT |
| XW2 (0) | crate 4 builds; every digest and span of `DIGESTS` matches `git show <commit>:<path>`; the frozen `frame_join` reprints `FRAME_JOIN1_RUN.txt`'s lines (section 1) byte for byte; the record names the toolchain and `ldd --version` | EXACT |
| XW2 (a) | the referee in platform mode against the frozen instrument called directly, bit for bit at every script point: `sxw_net` against `two_sector_ticks(.., ER, RE, true, true).net_per_decay` (and both sectors' `excess_trace`); `sxw_aphys` against `TauLadder::a_phys` (a `TauLadder` built on the same three tables); `LNK` against `geomspace(..).map(ln)`; `A[i]` against `a_phys(exp(LNK[i]))`; `sxw_solve` and `sxw_direct` against `x_join::solve` (a `Row` built from the reader, `fixed_points(rhs, nlo, nhi, npts)` through a wrapper that takes the three as arguments, verbatim otherwise; every `Solved` field); `sxw_rhs` against the same closure; `imax`, `amax`, `nmax` against lines 89 to 91 | EXACT |
| XW2 (b) | the referee in platform mode, printing with `frame_join.rs`'s format strings, reprints the root lines and the upper-bound lines of `FRAME_JOIN1_RUN.txt` for its seven rows, and with `first_heat2.rs`'s, `RUN.txt` lines 32 and 33's `A_th` | EXACT |
| XW3 | kernel mode against platform mode (entries E and L): each sector's excess within TSG3's bar, `1e-15 m` absolute; so `net` within `2e-15 m / decays` and `A` within `0.5 (2 n2 b2 + n1 b1)`, `b_t = 2e-15 m_t / decays_t`. `LNK`, `KAP`, `FSCAN`, every root and `nroots` printed as differences, the largest ratio to `abs(value)`, deciding nothing (a root's sensitivity is `1 / abs(1 - rhs'(n*))`, not bounded by this contract) | as written |
| XW4 | regime: no import, no `memory.grow`, `(memory 1784 1784)` before and after; every earlier pin, sha256 file and table byte-identical when regenerated on the joined kernel (amendment 5's XK0 list, lanes C and D's `pinsc.json`, `pinsd.json`, TS's `pinsts.json` and call files); the earlier gate scripts in their recorded state (S0 to S4, S1R, L1, lane M `gatex`, lane R `gater`, `gatek`, `gatea`, lanes C and D `gatec`, `gated`, TS `gatets`) | EXACT |
| XW5 | identities on the kernel, each EXACT and structural in f64: (i) `sxw_net` at `kappa = 0` is `+0` or `-0` (`e = exp(-0) = 1`, so `f = +-0` and both sectors keep the same bits); (ii) at `p = 0` and `p = 1` it is `+-0` (`s2 = 0`, so the read adds `+-0` to the populations, TSG5's row); (iii) `sxw_aphys(p, kappa)` equals section 2.2 formed by the host from the two `sxw_net` returns, bit for bit; (iv) `sxw_grid`'s `A[i]` equals `sxw_aphys(p, KAP[i])` bit for bit. Printed beside, deciding nothing: `abs(sxw_rhs(n) - n) / n` at every root | EXACT |
| XW6 | every device pin of section 8 equals the kernel's, at the launch shapes of section 8, twice; zero flags; the PTX build gate | EXACT |
| XW7 | speed, reported, deciding nothing: the kernel and the instrument per frame-step on the capacity table, and the device's walks per second at 300 records | reported |

| # | plant (a one-line change to a copy) | must turn red | nonzero in |
|---|---|---|---|
| WP1 | kernel: section 2.2 as `(2.0 * (n1 * net1)) - (n2 * net2)` (the rungs exchanged) | XW1 | every `sxw_aphys`, `sxw_grid` and `sxw_direct` call where `n2 net2 != n1 net1`, which is every drawn ladder's |
| WP2 | kernel: `der(0)` taken as the central difference `(y[1] - y[0]) / (x[1] - x[0])` | XW1 (w-solve's `FSCAN`, w-rhs) | every `rhs` evaluated in the first grid interval |
| WP3 | kernel: the lower extension `A[0]` (constant) in place of `(A[0] * kap) / exp(LNK[0])` | XW1 (w-rhs, `FSCAN`) | every `rhs` with `kappa` below `KAP[0]` |
| WP4 | kernel: the bisection's midpoint `0.5 * (a + b)` in place of `sqrt(a * b)` | XW1 (w-solve's `ROOTS`) | every root found by bisection |
| WP5 | kernel: `geomspace` without its two end assignments | XW1 (w-grid's `LNK[0]`, `LNK[ng - 1]`; w-solve's `FSCAN[0]`, `FSCAN[npts - 1]`) | every grid where `exp(ln(lo)) != lo` or `exp(ln(hi)) != hi` in kernel mode (checked on the scripts before the freeze of the pins; a grid where both are exact is not counted) |
| WP6 | kernel: `kappa_of_n` as `c * (y * y) * sqrt(n / h)` | XW1 (w-rhs, `FSCAN`) | the share of drawn `(c, y)` whose two associations round differently |
| WP7 | referee kernel mode: Rust `ln` in place of `ln_fdlibm` | XW1 | every grid and solve call where the two differ (`LNK`) |
| WP8 | referee platform mode: `interp_cubic`'s `u3` as `u * (u * u)` | XW2 (a) | every interior `rhs` where the two associations differ |
| WP9 | one character of a frozen file changed in a copy | XW2 (0) | the changed file's digest |
| WP10 | an import; apart, a `memory.grow` in a dead function | XW4 | the module |
| WP11 | kernel: `sxw_frames` not checking `SV`'s `1e300` bound | XW1 (w-refuse) | the `SV = 2e300` row |
| WP12 | a refused f64 export returning `+0.0` | XW1 (w-refuse) | every refused f64 call |
| WP13 | the device built with `-fmad=true` | XW6 (the PTX gate) | every leaf with a product feeding a sum |
| WP14 | the device WALK leaf storing `net` one slot ahead (into the next thread's slot) | XW6 (the guard's flag) | every WALK record |
| WP15 | the referee's XW2 (b) printer: one format width changed | XW2 (b) | the changed line |
| WP16 | kernel: `sxw_frames` leaving `ok[t]` set when refused | XW1 (w-refuse's last row) | the NaN-table sequence |

## 10. Outcomes (exactly one, read after the last build step, in this order; bits and plants only)

- **(d) not certified.** XW1, XW2 (0), (a), (b), XW4 or XW5 red, or a plant of those gates missed. No staked read is
  taken on the lane.
- **(c) the kernel certified, the device not.** Not (d), and XW6 red, or WP13 or WP14 missed. The stakes may read on the certified
  WebAssembly kernel (`SPEC_S1X.md` section 9).
- **(a) certified with the device.** Every gate green and every plant caught. Speed (XW7) is reported and decides no letter
  (amendment 1).

XW3 decides no letter; its red is a finding about the kernel's exponential or logarithm, reported with the letter.

## 11. The build, in certified steps

Every build and run through the scheduler, one at a time, never detached:

```
~/.local/bin/grace-sched run --owner holon --kind "lane W <step>" --peak <GB> --priority low --timeout <s> --wait 86400 -- \
  env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/tgt-lane-w CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 \
  nice -n 19 cargo <build|run> --release -p <crate> ...
```

(`--peak 4` for builds and pins, `--peak 2` for Node gates; exit 75 means resubmit.) Device jobs through
`engine/kernel/gate_s1x/gpu_run.sh bit "lane W <step>" <timeout> -- <cmd>` (the lock, 75 C to start, 83 C stop, 85 C kill). 30 GB of
disk kept free (`df -h /`); the first resource breach stops the work.

| step | builds | certified by (with its plants) |
|---|---|---|
| 1 | crate 4 (`frame_join.rs`, `x_join.rs`, `x_heat.rs`), `DIGESTS`, the engine's `exclude` line | XW2 (0); WP9 |
| 2 | `walkw.rs`, `wframes.rs`, `pinw.rs`, `gatew_ref.rs` | XW2 (a), (b), XW3; WP7, WP8, WP15 |
| 3 | `src/d8_walkw.wat`; `00_memory.wat` to `(memory 1784 1784)` with `$HEADW`; every script that asserts the page count (`950`) moved to `1784`; `gatew.mjs` | XW1, XW4, XW5; WP1 to WP6, WP10 to WP12, WP16 |
| 4 | `sxw.cu`, `build.sh`'s unit `sxw` | XW6, the PTX gate; WP13, WP14. Then XW7 and the letter in `S1X_RESULTS.md` |

## 12. Disclosure

Read while drafting: `CLAUDE.md` (byte-equal to `origin/main`'s); both stakes in full on `origin/main`; `SPEC_TS.md` in full,
`SPEC_TS_AMEND1.md` sections 0 to 3, `TS_RESULTS.md`; `SPEC_S1X_AMEND7.md` sections 0, 1, 4, 5 and 8 to 13; `S1X_RESULTS.md`'s
headings; `ripples_runs/LANES_LOG.md`; `holon-baryo` `walk.rs`, `two_sector.rs`, `examples/frame_join.rs` in full,
`examples/first_heat2.rs` lines 195 to 470 and its constants; `frame.rs`'s FRAME-JOIN-1 functions; `e0_two_sector.wat`'s walk, read,
travel and exports; `holon-kernel-ref` `two_sector.rs`'s API and `atom4::exp_k`; `translate.mjs`'s head and slot row; `build.sh`,
`gpu_run.sh`, `sxd.cu`, `xd6.mjs`'s head; `xk0.sh`; `SPEC_TRACE.md` and `SPEC_GOLDWORM.md`'s memory sections on `origin/main`.
Seen from the records: `FRAME_JOIN1_RUN.txt` in full (every root of its seven rows, including the primary `n* = 1.68561e4`, `kappa =
3.58211e-2`, `T* = 1.8767e16`, and `n_max = 8.0277e4`); `first_heat2/RUN.txt` lines 32 and 33 and `RUN_a2.txt` lines 33 and 45.
**No walk was run, no table built, no root computed** for this contract; no value at any of RANK-JOIN-1's `K` or FIRST-HEAT-3's
A2 start exists from this session.
