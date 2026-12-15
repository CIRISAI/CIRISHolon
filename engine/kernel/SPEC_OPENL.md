# The kernel, lane L: the read's line, open at both ends. The contract the fork is written against

Written 2026-12-14 for campaign 118 (NU-PASS-2), committed alone before any fragment, referee line or host exists.
Names, offsets and operation order are binding: the gates compare bits.

**What it is for.** NU-PASS-1 stopped at G-ONE-PASS on lane R's largest box (`NU_PASS1_RESULTS.md`). Lane R holds the
read's line as a periodic block of momenta, `L <= 32` cells. The single pass of a pattern under the moving read needs a
line on which the plane meets each part of the pattern once: a line long enough to hold the whole pass, with ends that
nothing comes back through. NU-DOSE-1's results name it: "the single-pass take, on a carrier that is not periodic along the
read's line (lane L)". This contract is lane L.

**What stops NU-PASS-1 on lane R, with its numbers** (free evolution, no read; the sizing behind this page):
- On the 32-cell ring the third orbit's with packet (13 momenta, `c_j = exp(-j^2 / 8)`) gives the plane weight NU-PASS-1
  printed: peak `4.890e-2` at `t = 38`, local maxima at `t = 45, 56, 71` of `0.882, 0.337, 0.107` of the peak.
- The same packet's continuous Gaussian (the same width, `s = pi/8` a cell) on a 512-cell line gives **one** maximum,
  `4.79e-2` at `t = 39`, and nothing above a thousandth of the peak after it. The trailing train is the packet meeting its
  own periodic images: the packet's speeds run from `-0.707` to `+0.707` across its momenta, it spreads from about 40
  cells of support to about 250 over 160 frames, and on 32 cells it overlaps itself.
- So the stop is the periodic wrap of a spreading packet on lane R's box (`L <= 32`, the block's momentum count `2L` and
  its `n = 4L <= 128`), not the read and not the packet's own shape.

**What the single pass needs, sized.** A line of 320 cells (640 half-cells, `n = 1280`), open at both ends; the packet
NU-PASS-1's width over the line's own momenta out to an amplitude of `1.3e-12`; the plane 16 cells behind the packet's
centre at the start; 144 frames for the third orbit (the weight left ahead of the plane at the end `<= 3e-17`), 32 for
the first orbit's member against the read. Density `n x n` complex: `26.2 MB`, twice (the state and one scratch). One
frame is `O(n^2)`; one read is `O(n)`.

## 1. What it rests on

- The walk is paper 2's: the frame `[(0,1), (1,1), (2,2), (1,1), (0,1)]`, `B(k) = su2(prod rot(ax, k_ax size / 2))`, lane R's
  `$r_beat` order. `rot(ax, th) = cos th - i sin th sigma_ax`.
- On the line axis `a`, a step `rot(a, (k_a + q) size / 2)` acting on the plane wave `e^(i q x / 2)` (`x` in half-cells) is
  the coin `rot(a, k_a size / 2)` followed by the shift that moves the `+1` part of `sigma_a` by `+size` half-cells and the
  `-1` part by `-size`: `(S psi)(x) = P+ psi(x - d) + P- psi(x + d)`, `P+- = (1 +- sigma_a) / 2`, `d = size`. On the other
  two axes a step is the coin `rot(ax, k_ax size / 2)` at fixed `k_ax`. This is lane R's `B(k0, k1 + q, k2)` (NU-DOSE-1's
  `sxr_blockm` at `a = (0,1,0)`) written in position, and on a ring of `np = 2L` half-cells it is the same operator.
- The read is lane R's channel A (`K0 = 1 - c P`, `K1 = (2p)^(1/2) P s_n`, `2p = 1 - e^(-h)`, `c = 1 - (1 - 2p)^(1/2)`) with
  `P = |sigma><sigma| (x) 1`, the plane at one half-cell site. Lane R's `phi_sigma` is that site in momentum.
- `Locks.antiparticle_frame`, `TravelCPT.travel_transpose` (the walk's CPT), `StraightLine.step8_speeds`.
- Lane R's certified kernel: source at `53116cda`, sha256 `6e83934a...`; NU-DOSE-1's fork (`e0_blockm.wat` appended),
  sha256 `3920bcb8...`.

## 2. The fork

Lane L's module is NU-DOSE-1's fork source (lane R's certified fragments at `53116cda` and `e0_blockm.wat`) with one
fragment appended, `f0_openl.wat`, and one line changed: the memory line of `00_memory.wat`, `525 525` raised to
`1326 1326`. Every function body of the fork is byte-equal inside lane L at the same index (the new fragment's functions and
its one global come after every certified one). The new fragment calls these certified functions unchanged: `$r_rho`,
`$r_blk`, `$r_blk_store`, `$r_m2mul`, `$r_m2scale`, `$r_m2add`, `$r_sxs`, `$r_tp`, `$r_fin`, `$r_refuse`, `$sx_rot`,
`$sx_pick`, `$sx_cmul`, `$r_zero`. They read the header at `$s`; lane L passes its own base, laid out so that each finds
its field where lane R's slot keeps it.

## 3. Memory: pages of its own

Base `$OL = 0x20D0000` (page 525, the first page past the fork's 525). Offsets from `$OL`:

| offset | what |
|---|---|
| 0 | ready (i32): 1 after an accepted `ol_line` |
| 4 | refusals (i32): the count of refused calls (`$r_refuse`) |
| 8 | np (i32): half-cell sites on the line |
| 12 | ring (i32): 0 open, 1 periodic |
| 16 | n (i32) = 2 np (`$r_rho`, `$r_blk` read it here) |
| 20 | nsubs (i32) |
| 24 | axis (i32): the line axis, 0, 1 or 2 |
| 28 | line_ok (i32) |
| 32 | state_ok (i32) |
| 40, 48, 56 | n0, n1, n2 (f64): the read's spin axis (`$r_sxs` reads them here) |
| 0x100 | SUBS: up to 45 x (axis f64, size f64), written by the host before `ol_line` |
| 0x1000 | COIN: 64 bytes a sub, the su2 of its coin, `[w, -z, -y, -x, y, -x, w, z]` |
| 0x4000 | VEC: n complex (the start, written by the host) |
| 0x10000 | RHO: n x n complex, row-major (`$r_rho`'s layout) |
| 0x1910000 | TMP: n x n complex, row-major, the shift's scratch |

A complex is (re, im), 16 bytes; index `2x + s` is half-cell `x`, spin `s`. The end is `$OL + 0x3210000`, page 1326.
`np <= 640`.

## 4. The requests (exports), their checks and their operations

Each returns 1 if accepted; a refused call returns 0 through `$r_refuse` and changes nothing else.

**`ol_line(nsubs i32, np i32, ring i32, axis i32, k0 f64, k1 f64, k2 f64, n0 f64, n1 f64, n2 f64)`.** Refused unless
`1 <= nsubs <= 45`, `np` even with `4 <= np <= 640`, `ring` 0 or 1, `axis` 0, 1 or 2, the six reals finite (`$r_fin`), every
sub's axis exactly 0.0, 1.0 or 2.0 and its size one of 1.0 .. 8.0 exactly (an integer), and every coin good. Coin `j`:
`th = (sx_pick(k, ax_j) * size_j) / 2.0`; `(w, x, y, z, bad) = sx_rot(ax_j, th)`; stored as above. On acceptance it writes
the header (np, ring, n, nsubs, axis, n0..n2, line_ok 1, ready 1, state_ok 0) and zeroes RHO over `n x n` and VEC over `n`.

**`ol_pure()`.** Refused unless line_ok. `rho[i][j] = cmul(v_i, conj v_j)` (`$sx_cmul(vr_i, vi_i, vr_j, -vi_j)`), `i` then
`j` rising; state_ok 1.

**`ol_walk()`.** Refused unless line_ok and state_ok. For `j = 0 .. nsubs - 1`, in order:
1. *Coin.* Every block `(x, y)`, `x` then `y` rising: `blk <- r_m2mul(r_m2mul(C, blk), C^dag)`, with `C^dag` given to
   `$r_m2mul` as `(c0, -c1, c4, -c5, c2, -c3, c6, -c7)` (lane R's `sxr_walk` with `B_i = B_j = C`).
2. *Shift*, only if `ax_j = axis`, distance `d = size_j`. Rows into TMP, then columns back into RHO. A source index outside
   `0 .. np - 1` is taken modulo `np` on a ring and read as `(+0.0, +0.0)` on an open line (what leaves an end is gone and
   nothing comes in). For axis 1 (`P+ = [[1/2, -i/2], [i/2, 1/2]]`):
   - rows: for every column `c`, `a = rho[2(x - d) + .][c]`, `b = rho[2(x + d) + .][c]`:
     `T[2x][c] = (((a0r + a1i) + (b0r - b1i)) * 0.5, ((a0i - a1r) + (b0i + b1r)) * 0.5)`,
     `T[2x+1][c] = (((a1r - a0i) + (b1r + b0i)) * 0.5, ((a1i + a0r) + (b1i - b0r)) * 0.5)`;
   - columns: for every row `r`, `v = T[r][2(y - d) + .]`, `w = T[r][2(y + d) + .]`:
     `rho[r][2y] = (((v0r - v1i) + (w0r + w1i)) * 0.5, ((v0i + v1r) + (w0i - w1r)) * 0.5)`,
     `rho[r][2y+1] = (((v1r + v0i) + (w1r - w0i)) * 0.5, ((v1i - v0r) + (w1i + w0r)) * 0.5)`.
   Rows `x` rising then columns; columns `y` rising then rows. Axis 0 (`sigma_x`) and axis 2 (`sigma_z`) have their own
   projector entries written the same way in the fragment and the referee; the stake uses axis 1 only.

**`ol_read(sigma2 i32, h f64)`.** Refused unless line_ok, state_ok, `h` finite and `>= 0`, and on an open line
`0 <= sigma2 < np`. The site: `sigma = sigma2 rem_euclid np` on a ring, `sigma2` on an open line. `tp = $r_tp(h)`;
`c = 1.0 - sqrt(1.0 - tp)`; `M = r_blk(sigma, sigma)`; `core = r_m2add(r_m2scale(M, c * c), r_m2scale(r_sxs(M), tp))` (lane
R's launch 2 with `M` the site's block). Then every entry in the site's two rows (columns rising) and then every entry in
its two columns outside those rows (rows rising): `x <- (x - (pr + rp) * c) + e`, with `pr = x` in the site's rows (else
`+0.0`), `rp = x` in the site's columns (else `+0.0`), `e = core[s][t]` on the site's own block (else `+0.0`), each part of
the complex separately. It is lane R's launch 3 with `phi` the site.

**`ol_refusals()`** returns the count.

## 5. The referee

`holon-kernel-ref`, module `openl` (`OpenLine`), with an example `openl_ref` that reads a request file and writes the state's
bytes at each `dump`. The transcendentals are the kernel's: `sx_sc(x)` is `loop1::sincos(x)` for `|x| < 64`, else bad;
`$a_exp` is `atom4::exp_k`. Every operation above in its order. The request file has one request a line: `line nsubs np
ring axis k0 k1 k2 n0 n1 n2` (reals as 16 hex digits of their bits), `sub ax size`, `vec <file of n complex, little-endian
f64>`, `pure`, `walk`, `read sigma2 h`, `dump <file>`.

## 6. Gates of the tier (each with its plant; the tier ships only when every gate is green and every plant convicted)

- **OL-FORK.** Every function body of NU-DOSE-1's fork (`3920bcb8...`) is byte-equal in lane L at its index, and lane L has
  more. The fork's `sxr_blockm` on lane L returns `B_m` bit-equal to the fork's for NU-DOSE-1's three blocks at `L = 16`.
  Plant: lane L built with one certified body changed (the constant `2.0` in `$r_beat` written `2.0000000000000004`):
  convicted (a body differs and the blocks differ).
- **OL-BIT.** The kernel and the referee give byte-equal RHO (sha256) after each of: a ring of `np = 32` at the third
  orbit's block with a plane-wave start, 16 frames, read at `h = 2/512` and at `h = ln 2` each frame; an open line of
  `np = 128` with a packet start, 24 frames, read at `h = ln 2`; an open line of `np = 640`, 3 frames, read at `h = 2/512`;
  each request's refusal count equal. Plant: the referee built with the shift's `0.5` applied before the sum in one entry
  (`a0r * 0.5 + ...`): convicted (differs).
- **OL-WALK.** On a ring of `np = 2L` (`L = 16`), the position walk equals lane R's block: the start `|m> (x) u` written in
  position, one frame on lane L, against `B_m u` from the fork's `sxr_blockm` written in position, every `m`, the three
  blocks of NU-DOSE-1, within `8 n eps` per entry (each entry of one frame passes through five steps, each step a sum of at
  most four products of unit-bounded factors, and the position transform of `n` terms on each side). Plant: the shift's
  `P+` and `P-` exchanged: convicted.
- **OL-OPEN.** The end lets what reaches it go: on an open line of `np = 128` the first orbit's member against the read (a
  packet at speed exactly 1, `B = exp(-i k1 sigma_y)`), started 24 cells from the left end, keeps `Tr rho <= 1e-20` after
  64 frames at `h = 0`; on a ring it keeps `|Tr rho - 1| <= n eps t`. Plant: the open run made on a ring: convicted.
- **OL-REFUSE.** Each check of section 4 refuses its case (np odd, np 642, axis 3, size 1.5, `h = -1`, `sigma2 = np` on an
  open line, a walk before a state) and the count rises by one each. Plant: the same with the open line's `sigma2` check
  removed from the request list's expectation: convicted (the count differs).

## 7. Binding

The host builds starts and reads RHO back; every walk and read is the kernel's. Each gate run is a scheduler job on the
processor. The tier's result page is `OPENL_RESULTS.md`; NU-PASS-2's stake names this tier by the sha256 of its module.
