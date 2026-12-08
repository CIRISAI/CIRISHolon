# BREAK-RANK-ONE-1, amendment 2: G-ORDER's plant, read on the referee in kernel mode

Campaign 131. Committed alone, before any read of D8 or of G-ORDER at the campaign's point. It replaces one plant the stake
names that cannot be built on what is bound, binds the referee stage's one change and the host file G-ORDER's comparison needs,
and states the order of work. It changes no branch, no prediction, no bar of D7 or D8, and no expected outcome.
`BREAK_RANK_ONE1_STAKE.md` (frozen at `13ffec5b`) and amendment 1 stand in every line this file does not replace.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-FIRST-VIOLATION-ONLY. The plant is read on the observable the gate reads (the per-beat
fidelity series of both orders) in the sector it acts on (the read class, whose plane carries both reads). The comparison counts
every beat and mode over the bar, not the first only. The digests in section 3 name bytes at named commits; lane R's own gates read
which build ran.

witness: CIRISHolon.Locks.J_sq (three copies and one read: rank one, the keystone this campaign tries to break)

## 1. G-ORDER's plant, replaced

**The stake's text:** "*Plant:* plane B given spin axis `e_1` on plane A's own plane (reads that do not commute) must differ by
more than `z_W`."

**Why it cannot be built on what is bound.** Lane R, and the referee stage as amendment 1 binds it, build one `Block` a request,
and a block carries one spin axis, `diag = (1, 1, 1)/sqrt 3`, for every read it takes. A read at `sigma2` acts on the cells of its
plane; two reads at distinct `sigma2` mod `2L` act on orthogonal vectors. So every pair of reads the lane can form in one request
commutes: on distinct planes because their supports are orthogonal, on one plane because both use the same `s_n`. No request the
lane answers can make two reads that do not commute, and G-ORDER could not be shown to convict anything.

**The plant now.** `br1ref answer kernel` (walkr in kernel mode) takes plane B with spin axis `e_1` on plane A's own plane by
setting the block's axis in place between the two reads, as `one_read1.rs`'s `lane4_point` turns the axis: a read token written
`<sigma2>x` is `set_axis(e_1)`, the read, `set_axis(diag)` (walkr's `Block::set_axis`, SPEC_S1X amendment 6). The two orders are the
schedules `D8P_AB` (`a,ax` every beat) and `D8P_BA` (`ax,a`), with `a` plane A's `sigma2` from AS1's plane, D8's planes otherwise.
At `diag` and `e_1` the two `s_n` do not commute, so the two orders differ.
- Both orders' fidelity series, one B request per mode and class at `h`, are answered by the referee in kernel mode and go
  through the same host comparison G-ORDER uses on the lane's series (`gorder.mjs cmp`, section 3): at every beat
  `|F_AB - F_BA| <= z_W`.
- **The sector it is nonzero in:** plane A's class, the one both reads act on (class 0 in D8). Its series carries the order
  difference; the other two classes' series do not, since by T2 a read is the identity on the other classes' sectors. The landing
  shows exactly this: over `z_W` on 540 of 540 class-0 requests, exactly zero on all 1,080 class-1 and class-2 requests.
- **Convicted** when that comparison is red on them: at least one beat over `z_W`. It prints the count of beats and modes over
  `z_W` and the largest difference against `z_W`.

**Why referee series may feed the gate.** The comparison reads fidelity series, and on what the lane can build the referee's
series and the lane's are one set of bits:
- G-PIN's 192 of 192 referee series in kernel mode equal lane R's bit for bit (`BREAK_RANK_ONE1_RESULTS_N1.md`);
- lane R's letter, outcome (a), certified with the device: the kernel against walkr in kernel mode bit for bit by XR6 and by step
  R6's 15,904 records (`kernel/s1x-build`, `7123266b`);
- the changed referee answers every request without an `x` read unchanged: G-PIN's 192 requests rerun on it give a table
  byte-identical to the bound one (sha256 of the sorted table `5dfa3e8a…0761` both).
So the plant tests the host comparison on series the lane's own would equal if the lane could build them.

**Way 1, the lane with `sxr_axis` (SPEC_S1X amendment 6),** does not gate D8. After amendment 6's letter it is a reported repeat
of this plant on the lane, and decides nothing.

## 2. The landing, taken off the campaign's point

On the referee in kernel mode at amendment 1's off-point: `L = 9`, 8 beats, one `h = 2/512`, V-C, AS1's modes (540 of 540 with a
band `+`), the three class states, so 1,620 request pairs and 12,960 beats a comparison. At `L = 9` AS1's plane gives `sigma = 0`
at every beat (`27 b rem 9 = 0`), so `a = 0`, `b = 4`. The bar is the stake's `z_W = 5.457e-12`.

| comparison | largest `|F_AB - F_BA|` | in `z_W` | beats nonzero | beats over `z_W` |
|---|---|---|---|---|
| the plant, `D8P_AB` against `D8P_BA` | `1.7585e-8` (mode 358, class 0, beat 7) | `3.2225e3` | 4,113 of 12,960, in 540 of 540 modes | 3,780, in 540 of 540 modes, class 0 only (classes 1 and 2 exactly zero): **CONVICTED** |
| beside: D8's own orders, `D8_AB` against `D8_BA` | `2.2204e-16` | `4.069e-5` | 6, in 3 modes | 0: green |

The landing is `3.2e3 z_W`, above the `10 z_W` floor for a plant: accepted. The beside line is D8's own two orders at the off-point
(`L = 9`, 8 beats), on the referee; it reads nothing at the campaign's point.

## 3. What is bound

| file | sha256 | at | change |
|---|---|---|---|
| `engine/crates/holon-kernel-ref/examples/br1ref.rs` | `de978231e1b87dff1999c0b480778863e7e0e6cc3d82789d2b07339efc31de67` | `e8cb077c` on `kernel/s1x-build` | the `x` read on `answer kernel` (section 1); `let mut` on the block; nothing else. It replaces amendment 1's `58ae47eb…9b33` |
| `conformance/unify/break_rank_one1_run/tools/gorder.mjs` | `7cfd306b51647177185674ef0f817eb4012bc846b1318406d82f1e0c98825967` | `470461c6` on `unify/break-rank-one1-run` | **the host change G-ORDER needs, new.** `sched`: D8_AB, D8_BA, D8P_AB, D8P_BA from AS1's plane, with `D8_AB` checked token for token against `br1_host.mjs sched`'s D8 line; `cmp`: the comparison of section 1 |
| `engine/crates/holon-kernel-ref/src/walkr/mod.rs` | as at `e8cb077c` | `kernel/s1x-build` | `Block::set_axis`, SPEC_S1X amendment 6 step 1; the read, walk and fidelity it already had are unchanged (amendment 6's XA0 regenerates the earlier pins byte-identical) |

Unchanged, keeping amendment 1's digests: `br1_host.mjs` `668aeb8a…30fc`, `mr1_run.mjs` `ce93adce…a5be`, `kernel.wasm`
`6e83934a…0481` (lane R's certified kernel; the lane answers D8's two orders on it, with no `x` read).

`run.sh` gains two stages, under the same digest checks plus the two above: `gorder` (the plant on the referee at `L = 12`, then
D8_AB and D8_BA on the lane and `gorder.mjs cmp`) and `d8` (D8 on the lane, the host's read).

## 4. The order of work

1. G-ORDER's plant at the campaign's point: `D8P_AB` and `D8P_BA` at `L = 12`, 512 beats, `h`, on the referee in kernel mode;
   `gorder.mjs cmp --plant` convicted.
2. G-ORDER on the lane: `D8_AB` and `D8_BA` at `L = 12` on lane R's certified kernel; `gorder.mjs cmp` green.
3. D8 with B3's read beside it, read as the stake writes it.

A red step stops the line; the next waits.

## 5. What was seen before this was written

- **Line D7, all ten runs** (D7a and D7b at `N = 1, 8, 64, 256, 512`, 1,296 modes each, on lane R's certified kernel):
  **D7-DOSE fires**, 0 misses; the largest leakage `4.899e-14` against `z_W`, so D-MIXES does not fire
  (`BREAK_RANK_ONE1_RESULTS_D7.md`).
- **Amendment 1's gates** as recorded there and in `BREAK_RANK_ONE1_RESULTS_N1.md`.
- **This amendment's landing** (section 2): the plant and D8's two orders at `L = 9`, 8 beats, on the referee.
- **Nothing of D8** at the campaign's point: no D8 request at `L = 12` was answered on the lane or on the referee, and no G-ORDER
  comparison at `L = 12` was taken.
