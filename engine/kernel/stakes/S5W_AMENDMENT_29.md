## Amendment 29, S5w before its staked read: the plants' lists, two plants added, the gate's readings and the lookup's place (2026-12-23)

**The word.** The research lead's of 2026-12-22, "go autonomous from here", and of 2026-12-23, "Yes resume, then
stake the coarse clock with heat and phase after the cube placement stake is done/built/read". This amendment
is the session's under those words, committed alone.

**What was seen** before it. W0 read 7 of 7 and `pins5w.json` was written (commit 782e30ce). The kernel's fold
is written by hand, `src_s5w/9c_walk5.wat` beside `src_s5w/00_memory.wat`; no function of `src_s5/99_water5.wat`
is changed. `kernel_s5w.wasm` built at 73,583 bytes with no import (commit 110b8be2), and `gate5w.mjs --no-cost`
read 8 of 8 at its first run, W10 unread. W1: the walk module equals the pins after 4,690 calls and 74,048 words
of counts, and with no walk begun reprints `mesh6(1)` over 512 frames. W3: equal records within each of the
seven groups. W4: the window's digest after the second placement is `0xa903a15271477ff3` in `hop(A0, A1)` and
in `stay(A0)`, and the 24 frames after are equal. W5: 1,352 sums close at 52 reads, the cube reads `16·3^77`,
and `edge`'s `k` is 0, −1, 0, −2, 0, −2, −3, −4, −5, −3, −5, −4, −4, −3, −3, −5, −3 at the 17 reads, the same
at level 3 and at level 26. W6: `r` at most 19.367 Å against 23.989 Å; the kernel's span at most 35.835 Å and
35.114 Å against 47.979 Å; at most 20 of 81 columns not generated. W7: 29 refusals by hand; the placements'
returns as staked; the bank holds 11 stacks after `place(A1)` and 10 after `place(A0)`.
The text changed once after that run (commit fc23bc8f, item 3 here): 73,587 bytes, sha256 `03acb46e…b6e0`;
the gate read 8 of 8 again and every gate line and read line equals the first run's.
`step_time5w.mjs` ran once on each of its three programs, on a machine other work shared: `home(A3)` 1.0792 ms
a step, `home(A0)` 1.0008; the five placements 0.58, 0.29, 0.19, 0.62 and 0.61 ms. `WaterMd` on the same 1,296
molecules read 5.20 to 5.31 ms a step at S5m's read (`S5M_RESULTS.md`, L10). So the sign of W10 was seen before
this amendment, which changes nothing of W10's protocol (Amendment 26 item 14).
One scratch program read the unplanted module's memory: after `m_walk_begin`, and after "`m_walk_away`; a
frame", all 1,296 molecules are coarse, a molecule's three sites hold one `V5`, and no molecule's `V5` equals
its `RELV5` by bits; `stay(A0)`'s first placement, of no column, changes the window's digest (the pins hold the
same: `0xbe3b7ea42633d915` after frame 25 and `0xb9a1c344b74bb9a1` after the placement).
Every edit of `plants5w.mjs` (23 plants) applies exactly once to the text as it stands and builds. No planted
module has been run on any gate or timed.

1. **How a plant is read.** By S5a's rule, as Amendment 24 item 5 states it: the first-named gate red, and no
   gate outside the list red. A gate is red when its line reads FAIL, whatever the cause. A script that halts
   (a placement refused where the script makes one, or a trap) is red for every gate that reads it: W1; W3 for
   its group; W4 for `hop(A0, A1)` and `stay(A0)`; W5, W6 and W7 for any script. `plants5w.mjs` builds one
   plant at a time and runs `gate5w.mjs --no-cost` on each, three at a time; the plant that is read with the
   cost runs alone after the others.

2. **The gate's readings**, where §15.8's rows leave one open, as `gate5w.mjs` takes them.
   - *The counters' change over a frame* (Amendment 26 item 12): the first frame's change is from the reading
     taken when `m_walk_begin` returns.
   - *W4*: the window's digest after the second placement; each of the 21 readings after each of frames 43 to
     66; the counts at the two scripts' ends. The bank's count and digest are not compared.
   - *W5*: the composites of level `L` that `m_walk_count` gives (36 cells at level 1, 27 children at levels 2
     to 26) add to the count of the focus's ancestor at level `L + 1`: child `(jz·3 + jy)·3 + jx` of level
     `L + 1`, `jx = (FX div 3^L) mod 3`, `jy = (FY div 3^L) mod 3`, `jz = (FZ div 3^(L−1)) mod 3`, and for
     `L = 26` the cube. `edge`: the two composites are children 0 and 1 of level 3 (`E0`) and of level 26
     (`E2`); `k` is child 1's count less `G`; at each of the 17 reads child 0 reads `G − k` and the two scripts
     read one `k`; `k ≠ 0` at one read or more.
   - *W6*: a column's molecules are those with their home in it, in memory order, against the record's rows of
     that column in the record's order; the record is read from `$GEN5` when `m_walk_begin` returns.
   - *W7*: `stay`'s bank is read after every frame and every placement; "the stacks that `m_walk_touched` read
     before that call" is their number.
   - *W9*: 24 regions: the header's 968 bytes, S0's ledger and S5's four tables as `pins5b.json` lists them,
     and the 18 regions of Amendment 26 item 1 at their sizes.
   - *W1's second clause*: with no walk begun the gate also reads that every reading of Amendment 26 item 10
     but `m_walk_digest` is 0 and that the readings change neither digest.

3. **The lookup's place** (Amendment 26 item 7). Code 7's count is formed from the bank as it stands before
   (a); (b) looks each arriving stack up after (a) has written the bank. No stack both leaves and arrives at
   one placement, so the two lookups find the same records, and the referee holds the same order. The
   kernel's first text (110b8be2) looked up once, before (a), and (b) read the stored result: under the plant
   "the bank's key compared on its low 32 bits" that text changes no reading of any script, because the bank
   is empty at `hop(A0, A4)`'s first placement and holds the home's records alone at its second. Derived from
   the text; no plant was run. The text of fc23bc8f looks up in (b).

4. **The plants' lists.** §15.8's table names each plant's first gate and some others. Derived from the gates'
   rows and the kernel's text before any planted run; a change from the stake's table is in bold.

   | plant | list, first-named first | the fault as planted, and the derivation |
   |---|---|---|
   | a banked member's `RELV5` written from its `V5` | W4, W1 | as staked. In (a) each banked row's `RELV5` is overwritten by its `V5`. `hop(A0, A1)`'s 11 stacks return with it, the digest covers `RELV5`, and `stay(A0)` banks nothing. W1 from the bank's digest after the first placement. The scripts of a group bank alike |
   | a banked stack's members returned in reverse order | W4, W1 | as staked. The digest runs molecule by molecule and a stack holds 13 to 19 |
   | a returning member's closes not advanced | W4, W1 | as staked. The 11 stacks return with the `dwell` they left with, 17 closes short of `stay`'s |
   | a generated member's closes not advanced | W4, W1 | as staked. An arriving generated stack bears the record's `dwell`, so by item 7's own test it is not its generated form: at `place(A0)` all 81 stacks of `A1` go to the bank (81 ≤ 256 − 11) and 70 columns arrive with the record's `dwell`, which the digest covers. `m_walk_touched` reads 81 before that call and the bank holds 81 after it, so W7's clause holds; each such stack adds `n − g = 0` to a count |
   | `m_work` not started again at a placement | W4, W1 | as staked. `m_work` after frame 43 carries the two legs before it, and the second leg's work is 15.11 kJ/mol in `hop(A0, A1)` and 0.0 in `stay(A0)` (the pins' `m_walk_work`: 66.99 then 82.10, and 66.99 twice) |
   | a placement of no column leaves the window's order as it stands | W4, W1 | as staked. A placement of no column skips (c). `stay(A0)`'s window keeps the order `m_walk_begin` gave it; `hop`'s is built whole |
   | the bank's key compared on its low 32 bits | W3, W1 | as staked, on the text of item 3. X is compared on its low 32 bits. At `hop(A0, A4)`'s `place(A4)`, (b) finds for each stack of `A4` the record (a) wrote for the stack of `A0` in its column, 9·2^32 away: the bank holds 0 stacks after the placement and 11 in `hop(A0, A1)`. No other script holds two addresses equal in X's low 32 bits |
   | the layer left out of the bank's key and of a column's stack | W3, W1, W7 | as staked: `hop(A0, A0z)`'s placements return 0 |
   | the carry dropped where a count is tripled | W5, W1 | as staked: `G_13 = 16·3^35` is under 2^64 and `G_14` is not |
   | a generated count stepped by 9 for 27 at one level | W5, W1 | as staked: `G_9 = 9·G_8` |
   | the window's columns left out of a composite's count | W5, W1 | as staked. The cells are counted from the window and the slab from the record: `hop(A0, A1)` ends with 141 in the focus's slab and 144 in the record's |
   | a placement's test of rest left out | W7, W1 | as staked: `refuse`'s `m_walk_place(A1)` with matter in play returns 81 |
   | a placement's test of the closed frame left out | W7, W1 | as staked: `refuse`'s placement inside a frame returns 0 |
   | an address outside the cube's interior not refused | W7, W1 | as staked. X's lower bound of 4 is read as 0: `m_walk_begin(3, 4, 0)` returns 1 |
   | the look's centre four stacks from the focus | W6, W1; **W3, W5, W7** | the box stands on the seam and `home`'s span is 9E less a fraction. In `walk` and `cross` the columns that leave at the first placement hold fine molecules: it is refused with code 4 and the script halts, which W3 reads for the two groups and W5 and W7 for the five scripts |
   | the look's centre in the column after the focus's | W1; **W3, W5, W6, W7** | the frame's centre stands up to 2E from the focus's column's corner, and in `walk` the matter in play reaches 3.12E from it (19.367 Å): 5.12E against the seam at 5E. W6 where that matter passes the seam at a frame's end; W3, W5 and W7 where it stands in a column that leaves at a placement, which is then refused; W5 also where no molecule of `edge` changes its composite |
   | a kept column's molecules ordered in reverse | W1 | as staked. `hop(A0, A1)` keeps no column; `stay(A0)` keeps all 81 twice and the second reversal restores the order, so W4 holds. The gate's own count of the generated form and `m_walk_touched` take a column's molecules in one order |
   | an arriving member's `cprev` left 0 | W1; **W4** | the digest covers `cprev`: after the second placement it is 0 in all 1,296 molecules of `hop(A0, A1)` and in none of `stay(A0)`. At the next step each arriving molecule's row is walked as fine before, and `m_work` puts each pair's energy out once |
   | the generator's record taken before the hand-up | W1; **W5** | `m_walk_begin` without its frame looking away: `closes5` is 3 and the record holds the molecules fine. Once handed up no column equals the record, so every stack that leaves is banked; `refuse`'s returns are as counted by hand, and `hop(A0, A1)` banks what `m_walk_touched` read. W5 where no molecule of `edge` changes its composite |
   | an element's `first` not rebuilt at a placement | W1; **W6** | after a placement every element's `first` reads 0: no molecule above molecule 0 is its element's lowest member, and no element but the one that holds molecule 0 is handed up or refined. An element fine at a placement of `walk` stays fine behind the frame: W6 where one stands farther than `9E − R_MOL` from the matter in play ahead |
   | the bank's base at the scratch window's | W9, W1, W4; **W3, W5, W6, W7** | (b) writes the new window over the records (a) wrote: the banked stacks are lost, a record's header holds a row's bytes, and `m_walk_bank_digest` runs as many rows as those bytes say. Where it runs past the memory the script halts |
   | **`kernel_s5m.wasm` with one byte changed** (added, item 5) | W2 | the gate is handed a copy with its last byte changed; no other gate reads the older modules |
   | **an idle loop in every step** (added, item 5) | W10 | 8,000,000 turns of a multiply and an add at the head of `$m_step`, its last word stored in the walk's scratch word, which no digest covers. A loop of 8,000,000 turns read 9.5 to 9.7 ms alone in a module of its own, above `WaterMd`'s step |

5. **Two plants added.** §15.8's table holds no plant for W2 or for W10. W2's: `gate5w.mjs` takes the two
   older modules' paths as its second and third arguments, and the plant hands it `kernel_s5m.wasm` with one
   byte changed. W10's: the plant above, read by `gate5w.mjs` with the cost, alone on the machine: W10 red and
   W1 to W9 green.

No gate's HIT, no script, no pin and no branch of §15.8 changes.
