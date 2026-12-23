# S5w results: the window on the folded cube

Stake: `engine/SCAFFOLD.md` §15.8; contract `SPEC_S5.md` Amendment 26 as Amendments 27 to 29 settle it. The walk module `engine/kernel/kernel_s5w.wasm` (`build_s5w.sh`; 73,587 bytes, sha256 `03acb46e95ad6cc8cd1a017521352ac09fa482d7d542b1e08e067e0fcbd5b6e0`, 0 imports, 558 pages) is the S5 text unchanged, a memory fragment and one hand-written fragment, `src_s5w/9c_walk5.wat`, whose 50 functions are 5,277 bytes of code. `kernel_s5.wasm` and `kernel_s5m.wasm` are the bytes `S5M_RESULTS.md` was read on. The pins are `pins5w.json`; `pins5w.sha256` holds them and the module.

## The finding

**The window stands anywhere in the cube.** Scene 6's window of 1,296 molecules is placed on a folded cube of `3^26 × 3^26` stacks in `3^25` layers, 1,578.6 m across, 2,104.8 m tall and `16·3^77` = 8.759e37 molecules. The kernel's records at the far corner are its records at the origin by bits: home at 4 addresses, walk at 3, cross at 2, hop at 7 pairs, stay at 2, edge at 2.

**An excursion leaves no trace.** `hop(A0, A1)`, away by nine stacks and back, and `stay(A0)` read one window digest after the second placement, `0xa903a15271477ff3`, and every reading of the 24 frames that follow is equal by bits. The bank held 11 stacks while the window was away, and holds 10 after the return.

**The counts close to the last molecule over 26 levels.** At 52 reads of 20 scripts the children of the focus's ancestor add to that ancestor at every level, 1,352 sums in the gate's own whole numbers, and the cube reads `16·3^77` = 87590417430723510113234494937116028208 at every read. A molecule that crosses a boundary is counted across it: `edge` reads one `k` at level 3 and at level 26, `k` = 0, −1, 0, −2, 0, −2, −3, −4, −5, −3, −5, −4, −4, −3, −3, −5, −3 at the 17 reads.

**The kernel equals the referee by bits** after 4,690 calls and 74,048 words of counts, at the first run of its first text. Nine gates are green on two whole runs with every gate line and read line equal but W10's; 23 of 23 planted faults are caught.

**The cost.** A framed step of `home(A3)` reads 0.7798 and 0.9654 ms, the medians of five processes in two runs, against `WaterMd`'s 6.9616 and 6.6732 ms on the same 1,296 molecules: 8.93 and 6.91 times. A placement reads 0.18 to 0.79 ms.

**The branch is (h).** Every gate is green: the window stands anywhere in the cube, and the counts close to the last molecule over 26 levels.

## The gates

`node gate5w.mjs`, twice on 2026-12-23, each 9 of 9; W0 is `cargo test --release -p holon-kernel-ref --test kernel5w_ref`, 7 of 7 before the kernel's text existed (commit 782e30ce).

| gate | reading |
|---|---|
| W0 the referee | 7 of 7: the earlier pins unmoved; the fold against the unfolded run within the floor; the reading has teeth |
| W1 bits | equal to `Mirror`'s pins after 4,690 calls and 74,048 words of counts: 20 scripts (2,770 frames of 21 readings, 31 placements, 52 reads of the counts) and `refuse`'s 76 calls. With no walk begun the module reprints `pins5m.json`'s `mesh6(1)` over 512 frames |
| W2 nothing moved | `kernel_s5.wasm` `aa11f176…1e55`, `kernel_s5m.wasm` `115ccdf0…80af` and the four shared texts are the committed bytes |
| W3 the same bits at any address | records equal by bits within each of seven groups; the far corner is 1,578.6 m and 2,104.8 m from the first address |
| W4 an excursion leaves no trace | the digest `0xa903a15271477ff3` in both scripts; frames 43 to 66 equal; the 1,424 words of counts at the end equal |
| W5 the counts close | 1,352 sums; the cube `16·3^77` at 52 reads; `edge`'s `k ≠ 0` at 14 of 17 reads, the same at `E0`'s level 3 and `E2`'s level 26 |
| W6 the seam, and rest | the referee's `r` at most 19.367 Å against 23.989 Å; the kernel's span at most 35.835 Å in x and 35.114 Å in y against 47.979 Å; after each of 2,770 frames the gate's own count of the columns not generated is `m_walk_touched`'s, at most 20 of 81 |
| W7 the bank, the placements and the refusals | `refuse` as counted by hand, 29 refused calls; the placements return 9, 9, 9 (walk), 9, 9 (cross), 81, 81 (a far hop), 27, 27 (a hop by three), 0, 0 (stay); the bank holds what `m_walk_touched` read |
| W9 regime | no imports; memory `558 558`; 26 bases and 8 sizes by name; 24 regions disjoint, the bank ending at 0x22E0000 |
| W10 cost | run 1: 0.7542, 0.7798, 0.7149, 1.2627, 1.2990 ms a step against `WaterMd`'s 7.6661, 6.7133, 6.9701, 6.8568, 6.9616; run 2: 0.7612, 0.9874, 0.9654, 0.7881, 1.0916 against 7.4481, 7.0905, 6.1683, 6.6732, 5.6512 |

Reported with W10: `home(A0)` 0.7738 and 0.8182 ms a step; `walk(A0)`'s three placements of 9 columns 0.41 to 0.57, 0.18 to 0.32 and 0.18 to 0.32 ms; `hop(A0, A1)`'s two of 81 columns 0.45 to 0.79 and 0.43 to 0.70 ms. The module is 7,380 bytes over `kernel_s5m.wasm`.

The times are one rented machine's on one day. `WaterMd` read 5.20 to 5.31 ms a step at S5m's read a day earlier and 5.65 to 7.67 here; the kernel's first timing, on a machine other work shared, read 1.08 ms.

## The planted faults

`node plants5w.mjs`: 23 faults, each built into a module of its own and read by the whole gate. Every one turns its first-named gate red. Twenty-two turn exactly the gates Amendment 29 lists for them. The twenty-third, an element's `first` not rebuilt at a placement, also turns W3, W5 and W7 red: no element is handed up after a placement, so `walk`'s placement before frame 257 is refused with code 4 and the three walks halt. The list in `plants5w.mjs` carries the three gates with that reason. On the research lead's word of 2026-12-23 (build mode) no amendment was written for it.

| fault | red |
|---|---|
| a banked member's `RELV5` written from its `V5`; a banked stack returned in reverse; a returning member's closes not advanced; a generated member's closes not advanced; `m_work` not started again at a placement; a placement of no column keeps the window's order | W4, W1 |
| the bank's key compared on its low 32 bits | W3, W1 |
| the layer left out of the key and of a column's stack | W3, W1, W7 |
| the carry dropped where a count is tripled; a count stepped by 9 for 27 at one level; the window left out of a count | W5, W1 |
| the test of rest left out; the test of the closed frame left out; an address outside the interior not refused | W7, W1 |
| the look's centre four stacks off | W6, W1, W3, W5, W7 |
| the look's centre one column on; a kept column reversed; the record taken before the hand-up | W1 |
| an arriving member's `cprev` left 0 | W1, W4 |
| an element's `first` not rebuilt at a placement | W1, W3, W5, W6, W7 |
| the bank's base at the scratch window's | W9, W1, W3, W4, W5, W6, W7 |
| `kernel_s5m.wasm` with one byte changed | W2 |
| an idle loop of 8,000,000 turns in every step | W10 (10.88 ms against 7.09) |

## What the build changed after its first run

One thing. The first text looked each arriving stack up in the bank once, before the bank was written, and read the stored answer when it built the window. Every script read the same bits either way. Deriving the plants showed that one planted fault, the bank's key compared on 32 bits, changed no reading on that text. The text now looks up where the contract's words put it (commit fc23bc8f); the gate's lines are the first run's.

## Not claimed

That a stack of walled films is the milestone's cube, or that the exact generated branch reads campaign 149: both are the research lead's. A composite carried without its members, a hand-down by a statistic, heat, phase or any clock above the window: the next capabilities (`engine/kernel/briefs/`). A walk past the bank's 256 stacks. That TIP3P is derived.
