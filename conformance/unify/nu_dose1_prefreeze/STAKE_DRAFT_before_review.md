# NU-DOSE-1 stake (DRAFT, not frozen): which member of the third orbit the moving read leaves standing, and the dose law

Campaign 118 (with 136's run (d)). Written 2026-12-14 after `NU_MEMBER_NOTE.md` (branch `unify/nu-member-paid`), with every
number of that note in view. No instrument exists for this stake and nothing has been run at its parameter point.

witness: `Locks.antiparticle_frame` (step 4: the read is its own CPT image), `TravelCPT.travel_transpose` (the walk's CPT is
the half-turn about the middle axis), `StraightLine.step8_speeds` (the speeds of the returning patterns), `NuOrbits.three_orbits`
(the rule's five rows in three orbits for a read across the middle axis). The object read is the pair of members of an orbit
under one read, never a lone pattern; the read is across the middle axis because `NuMember.rule_line_middle` puts it there.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-VOLUME-SCALE, M-CONTROL-CANNOT-FAIL, M-PROVENANCE-OVERREACH. The sector the
plant acts on is the quantity its gate reads, and each plant's fault is nonzero in that sector: G-FORK and G-REF read the
matrices `B_m` and each plant changes them; G-CPT reads the transpose relation and its plant drops the transpose; G-MODE
reads the return at the period and its plant moves the momentum; G-ZERO reads `F` and its plant turns the read on.
M-PROVENANCE-OVERREACH: the results record the sha256 of the kernel, the driver and the host for every read, and claim
nothing about a file not hashed. M-HOMOG: the read is local, one plane of sites, and the carrier is uniform
across it. M-VOLUME-SCALE: one box, `L = 16`; no number is extrapolated in `L`. M-CONTROL-CANNOT-FAIL: line D's branch
FLAT is forecast from first-order arithmetic and can fail (branches G-LAW and NEITHER are live).

## The question

The rule `4 / (1 - v)^2` takes the third orbit's member moving with the read (`22.392`) and the first orbit's member moving
against it (`1`; the member with it is the heavy state). `NU_MEMBER_NOTE.md`: no statement on the record sets a sign that
differs between the two patterns. This stake reads the walk itself: under one moving read, which member of each orbit does
the read leave standing (the lower rate), and does the first-order dose go as `1 / g`?

## The carrier

- **The walk:** the frame `[(0,1), (1,1), (2,2), (1,1), (0,1)]` (axis, half-cells), start 0, paper 2's `U(k) = ABCBA`,
  `cos omega = c1 c2 c3`. Axis 1 is the middle axis (spin matrix `sigma_y`).
- **The block:** lane R's density block on the momenta a plane couples, with the plane **across the middle axis**: `B_m`
  is the frame at `(k0, k1 + q_m, k2)`, `q_m = 2 pi m / L`, `m = 0 .. 2L - 1`, `L = 16`, dimension `n = 4L = 64`.
- **The read:** channel A (C1: `K0 = P_off + (1 - 2p)^(1/2) P_on`, `K1 = (2p)^(1/2) P_on s_n`, `2p = 1 - e^-h`) on the
  plane `x1 = sigma`, `f = 1/(2L)`. Spin axis `n = (1, 0, 1) / 2^(1/2)`: step 4 needs `s_n` kept by CPT, which is complex
  conjugation in this basis, so `n_y = 0`; the in-plane direction is the record's read axis `(1,1,1)/3^(1/2)` (`held_reads.rs`)
  with its `y` part removed. **This stake's choice**, named.
- **The plane moves at light's speed along `+x1`:** `sigma2_b = 2b mod 2L` (half-cells) at frame `b`. Once a frame, read
  first, then the frame (lane R's order). `T = 512` frames.
- **The members**, each the band `e^(-i omega)` of `U` at its momentum, velocity by paper 2's formula
  `v_a = sin k_a c_b c_c / sin omega`:

| row | block `(k0, k2)` | with the read (`v1 > 0`) | against (`v1 < 0`) | period | `g` with, against |
|---|---|---|---|---|---|
| first orbit | `(0, 0)` | `k1 = pi/8`, `v1 = +1` | `k1 = -pi/8`, `v1 = -1` | 16 | `0`, `2` |
| third orbit | `(pi/4, 0)` | `k1 = pi/4`, `v1 = +3^(-1/2)` | `k1 = -pi/4`, `v1 = -3^(-1/2)` | 6 | `0.4226`, `1.5774` |
| rest | `(pi/2, pi/2)` | `k1 = pi/8`, `v1 = 0` | | 4 | `1` |

  Each pair is one orbit: the against member is the with member's CPT image, `(k0, -k1, k2)`, same band.

## Definitions fixed before any run

- `F(t)`, the fidelity with the start after `t` frames. `G(h)`: minus the least-squares slope of `ln F(t)` over `t = 64 .. 512`.
- `a(h) = (4 G(h/2) - G(h)) / h`; `A = (4 a(h/2) - a(h)) / 3` from `h, h/2, h/4`; residual `r = |a(h) - A|`; `h = 2/512`.
- **D-LAW value** of a member: `D = f (1 - f c^2)`, `c = n . nhat`, `nhat = u^dag sigma u` of its start vector. Arithmetic:
  one application costs a plane wave `2p f (1 - f c^2)` at first order; nothing in it depends on `v`.
- `Delta_j = G_against(h) - G_with(h)` for orbit `j`, at `h = 2/512`.

**Bars, derived (BREAK-RANK-ONE-1's model, `BREAK_RANK_ONE1_STAKE.md`, "The bars").** Rounding moves `ln F` by at most
`n eps` a frame, so a fitted `G` by at most `z_G = n eps = 1.4211e-14` (`n = 64`, `eps = 2^-52`); a difference of two by
`2 z_G`. `a(h)` by at most `z_R = 5 n eps / h = 1.8190e-11`; `A` by `3 z_R`. Weight bar `z_W = n eps T = 7.276e-12`.

## Lines and branches (exactly one per line)

- **M3, the third orbit.** WITH-STANDS: `Delta_3 > 2 z_G`. AGAINST-STANDS: `Delta_3 < -2 z_G`. TIE: otherwise.
- **M1, the first orbit.** The same three branches on `Delta_1`.
- **D, the dose law, on the third orbit's two members.** FLAT: `|A_i - D_i| <= r_i + 3 z_R` for both. Else G-LAW:
  `|A_with / A_against - 3.7321| <= (r_with / A_with + r_against / A_against) 3.7321` (`3.7321 = g_against / g_with`).
  Else NEITHER.
- Printed beside, not branched: `F` at every multiple of each member's period; `G` and `A` of the rest row and of the first
  orbit's members.

**Forecast (counts zero).** D: FLAT (MOVING-READ-1 fired B-NOT-G on a periodic box: a plane wave's share of a plane is `f`
whatever its speed). M3: WITH-STANDS and M1: AGAINST-STANDS would be the rule's assignment read by the walk; no forecast is
made for either sign. If M3 and M1 fire opposite signs, the walk gives the sign that differs between the two patterns.

## The instrument

A fork of lane R's certified WebAssembly kernel (sha256 `6e83934a...`, as BREAK-RANK-ONE-1 amendment 1 binds it), on its
own fragment: `sxr_blockm(L, k, place, n, a0, a1, a2)`, lane R's `sxr_block` with `q_m` multiplied by `a_i` on axis `i`
(`a = (1,1,1)`: the certified block; `a = (0,1,0)`: the plane across the middle axis). `q 1.0 = q` and `k + q 0.0 = k`
exactly, so every other operation is the certified kernel's. Walk, read and fidelity: lane R's certified `sxr_walk`,
`sxr_read`, `sxr_fid`. A Node driver and host on the processor, through the scheduler, one job at a time.

## Gates, each with its plant (a red gate stops the run; no staked read is taken)

- **G-FORK.** The fork's `sxr_blockm` at `a = (1,1,1)` returns `B_m` bit-equal to the certified kernel's `sxr_block` on 6
  blocks (BREAK-RANK-ONE-1's V-C at `L = 12`, 3 drawn `k`; the frame at `L = 16`, 3 drawn `k`). Plant: the fork with `a`
  applied to axis 0 in place of axis 1 at `a = (0,1,0)`, read against G-REF's values: convicted.
- **G-REF.** At `a = (0,1,0)`, every `B_m` of the three staked blocks is bit-equal to the certified `sxr_block`'s `B_0` at base
  `(k0, k1 + q_m, k2)` (where `q_0 = 0` exactly). Plant: the same comparison with base `(k0 + q_m, k1 + q_m, k2 + q_m)`:
  convicted (differs at some `m`).
- **G-CPT.** In each staked block, `B` at `-k1` equals the transpose of `B` at `k1` within `4 eps` per entry
  (`TravelCPT.travel_transpose`). Plant: the same check without the transpose: convicted.
- **G-MODE.** Each member's `B^P = 1` within `64 eps` at its period `P` and not at any smaller divisor; the start vector's
  `v1` from paper 2's formula has the table's sign and size to `1e-12`. Plant: the third orbit's with member at `m + 1`:
  convicted (no return at 6).
- **G-ZERO.** At `h = 0` every member's `F(t) = 1` within `z_W` for 512 frames. Plant: the same at `h = 2/512`: convicted.

## Prior art

Discrete-time walks with antiparticles: D'Ariano, Mosco, Perinotti and Tosini, arXiv:1603.06442; Mlodinow and Brun,
arXiv:1802.03910 (search summaries, `NU_MEMBER_NOTE.md`). The walk is Cedzich, Joye, Werner and Werner's (paper 2). The
seesaw: Minkowski; Gell-Mann, Ramond and Slansky; Yanagida; Mohapatra and Senjanovic.
