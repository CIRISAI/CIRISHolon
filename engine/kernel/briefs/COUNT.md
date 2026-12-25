# Brief: the counted tier on the kernel

DRAFT for the research lead, 2026-12-24. Nothing in this brief is built.

Build mode (`BUILD_MODE.md`). Three drafts, written from the kernel's side, the phone's side and the side of the
scripts, are joined here; what was left out of them and why is said to the research lead with the draft. The brief is
edited in place as the build learns. Every number carries its regime and the file that holds it. A number nobody has
read is named as that, with its bar and what is built if the bar is missed (part 6).

## 0. The model, and what this brief builds

The research lead asked on 2026-12-24: "Is that a plan for an engineering? ... what about byte models and such? What
is the emerging model?" This file is the engineering plan for the part of the model that is ready to build. The
measurements of `REASON.md` part 6.3 are choosing a model of three parts, each asked only for what the part below it
cannot carry:

| part | what it is | asked for | cost a byte | where it stands |
|---|---|---|---|---|
| 1. counts | a table of counts by context with back-off, trained by counting in one pass | spelling and phrases: the next byte from the last 5 to 8 | one lookup for each length of context, no multiply-adds | at 5 bytes of context on 3,072,000 bytes counted, 1.5121 bits a character under arm (a)'s 1.6379 (KN, met); the same counts read by Kneser and Ney's discounts 1.4651 (KE, met); counted on the whole file and cut for that reading to arm (a)'s 4,400,248-byte download, 1.3211 at 8 bytes (KQ, met on its builder's read); with a match on the window's own bytes 1.501841 (KC, met) |
| 2. the kernel's process on the table | about 30 numbers moved once a byte, its read-out added to the table's log-probabilities | what the table's 5 to 8 bytes cannot hold | 8,580 to 11,296 multiply-adds | unread: KT. The process alone reads 2.7242 to 2.9508 at 1,500 steps, over the 2-byte table's 2.4482. KG on its builder's read, checks owed: with the map chosen by the byte, 2.3694 at `r` = 8 (9,736 multiply-adds, 162,304 bytes held) and 2.2098 at `r` = 16 (10,256, 182,784 bytes), each under the control's 2.7242 (ratios 64.77 and 79.38) and over the counted table in the same bytes by 0.4641 ± 0.0084 and 0.3171 ± 0.0077: KG's bar missed at both cells; `r` = 32 and the whole map being read |
| 3. the arm, called rarely | F2's beat transformer | reasoning over the window | 3,588,096 multiply-adds a call | its gain from far places over the 5-byte table 0.0451 ± 0.0187 (KP, missed); mixed with the table it reads 1.4509 against the table's 1.5121, and the quarter of places where the table is least sure does not hold half of what it adds (KM on its builder's read: the mix met, the gate missed) |

All three read bytes, so every script is one alphabet of 256 and no part has a vocabulary. The published byte models
arrive at this shape from the large end. MegaByte (Yu and co-authors 2023) runs a large model over patches and a small
local model for the bytes inside them: parts 3 and 1. The Byte Latent Transformer (Pagnoni and co-authors 2024) cuts
its patches where a small byte model's entropy rises, and adds hashed embeddings of each byte's last 3 to 8 bytes: the
table's entropy is the gate KM read, and the table's contexts are those n-grams counted whole. MambaByte (Wang and
co-authors 2024) holds a fixed state on bytes, so a byte costs the same at any length: part 2's process, a convergent
finding. ByT5 (Xue and co-authors 2022) showed one byte model serving every language, which is choice 3.10 here.

**What part 1 does not do.** The counted table spells and continues phrases. It holds nothing beyond its context and
does no reasoning; reasoning is asked of parts 2 and 3, and neither is in this build. The demo's chips are part 1's
next bytes from its last 5 to 8 bytes, and nothing more.

**This brief builds part 1** as a kernel capability. Parts 2 and 3 need four things from it, and it gives exactly
these: the 256 values of the next byte's distribution at a fixed address at every byte (`DIST`); its entropy
(`n_ent`), which places a call to part 3; the counts at each length of context (`ENT`), which part 2 or an arm takes
as features; and the table's own reading `log p`, to which their read-outs are added.

## 1. What it does

**The capability.** A table of counts of bytes after contexts of 0 to `C` bytes (`C` ≤ 8), in the kernel's memory,
with three verbs:

- **count** a text into the table: every byte after each of its contexts, in whole numbers;
- **predict** the next byte: one byte's probability, its bits, or the whole distribution over 256 bytes;
- **take** a counted text **back out**: the counts are sums, so the table after `count(t); take(t)` is the table
  before, byte for byte in memory.

The table is held in two forms. The **live form** counts and takes out. The **packed form** is a file read in place
with no parsing: KN's KNT1 layout (`ntable::LAYOUT`), or KQ's pair of KNT1 files, the phone's download. The counts are
read two ways: **W**, KN's interpolation, the reading every pin on the record was made with; and **K**, Kneser and
Ney's in Chen and Goodman's modified form, the reading KE's pursuit makes the table's. A **match** on the reader's own
last bytes (KC) is laid over either reading.

**The demo.** A page on a phone (part 4). It opens on the 4.4 MB table, takes typed text, offers the next words as
three chips, shades each byte by its bits, counts a pasted piece into a live table and takes it back out, and prints
the table's digest before and after, equal.

**Exports**, 24 calls, prefix `n_`: `law`, `begin`, `feed`, `end`, `take`, `rreset`, `push`, `mark`, `back`, `read`,
`match`, `prob`, `bits`, `dist`, `ent`, `ctx`, `src`, `open`, `close`, `merge`, `save`, `load`, `digest`, `why`.

**Not in it.** Reasoning: the table holds nothing beyond its context; reasoning is asked of parts 2 and 3, and
neither is in this build. Parts 2 and 3. The cut (it is made by the referee: `ntable::cut_contexts` and KQ's `nprune`). Writing
KNT1 in the kernel. Readings C and D of KE. A context counted in characters (part 3.10). An arithmetic coder.

## 2. Basis

### 2.1 The recorded results it stands on

Every table below is counted on TinyStories-valid (sha256 `94e43181...cb38b4`) and scored on ORIGIN-1's 400 windows
(`/home/user/runs/kn/windows.u8`, sha256 `de937a05...`), 128 predictions a window, the context cut at the window's
first byte; a paired difference is window by window, its standard error the sample deviation over 20.

| what | number | regime | file |
|---|---|---|---|
| KN: the table read by W at 0 to 8 bytes, counted on the first 3,072,000 bytes | 4.4619, 3.3107, 2.4482, 1.8838, 1.6231, **1.5121**, 1.4735, 1.4842, 1.5253 on 93 to 2,228,448 entries | against arm (a) at seed 9, 1.6379: 0.1258 ± 0.0074, ratio 17.06, KN's bar met | `/home/user/runs/kn/score.txt`, lane/kn `90236eef`; `engine/kernel/reason/KN_RESULTS.md` on lane/kn `537c4886` |
| the same, the whole file | 1.4402 at 5 bytes on 743,317 entries and 6,469,376 bytes held | | same file |
| KNT1 read back from the file alone | 1.512135718 from the file and in memory, 400 of 400 window means equal bit for bit; 3,056,704 bytes, sha256 `1710218b...316e88d3`; at 3 bytes 239,576 bytes, sha256 `9cee04ef...5feb469` | | `/home/user/runs/kn/pack.txt` |
| KN's cut by whole contexts to 4,400,248 bytes | 1.3723 at 7 bytes on 781,538 entries, the least KN's cuts reach in that size | whole file | `/home/user/runs/kn/pursuit.txt`, lane/kn `52676540` |
| counting by sorting keys, `ntable::count`, lengths 0 to 8 | 3,072,000 bytes in 0.8 s; the whole file in 5.8 s | native, one core, this machine | `/home/user/runs/kn/score.txt` |
| the packed table's speed, W | at 5 bytes 1,840,666 bytes a second for one byte's probability and 599,687 for the whole distribution; at 3 bytes 5,620,214 and 952,110 | native, one core, a Xeon at 2.10 GHz beside three training runs, load 4.28; medians of five readings of 1,800,000 bytes of the scoring text read as one stream | `/home/user/runs/kn/speed.txt` |
| KE: the same counts read by K | **1.4651** at 5 bytes, 0.0470 ± 0.0042 under W, ratio 11.27; D (PPMD) 1.4977, ratio 4.34; KE's bar met by D and K; K adds 148,651 continuation entries (740,304 bytes) | first 3,072,000 bytes | `/home/user/runs/ke/paired.txt`, `score.txt`; `engine/kernel/reason/KE_RESULTS.md` on lane/ke `bba39c4a` |
| K's cost natively | 51,200 whole distributions in 0.17 s by K and 0.13 s by W | in memory, one core, beside three training runs | `/home/user/runs/ke/score.txt`, column `dist_seconds` |
| KQ: the cut made for K, two KNT1 files within 4,400,248 bytes | **1.3211** at `C` = 8 (files 3,895,896 + 504,352 bytes; 785,386 + 67,115 entries), 0.0512 ± 0.0038 under KN's 1.3723, ratio 13.32; 1.3224 at 7 and 1.3470 at 6; bar met at all three | whole file | `/home/user/runs/kq/bar.txt`, lane/kq `27d87587` (results file owed) |
| KQ's files on disk | at `C` = 8 `kq_c8_first.knt` 3,895,896 bytes, sha256 `11fffb6f...14c36cc9`, and `kq_c8_plain.knt` 504,352 bytes, sha256 `e1a721f8...ec22d30d`, read back from the files alone to 1.3211056221, 400 of 400 window means equal bit for bit with memory; the pairs at `C` = 6 (1.3469958182) and 7 (1.3224240273) beside them | whole file | `/home/user/runs/kq/pack.txt`, `/home/user/runs/kq/kq_c{6,7,8}_{first,plain}.knt` |
| KQ on the first 3,072,000 bytes, no bar | 1.4032 at `C` = 6 cut to 3,056,704 bytes, under K at 5 bytes uncut, 1.4651, by 23.62 standard errors; as many predictions counted as a 1,500-step run trains on, and not the arms' own training bytes (those are drawn from the whole file) | first 3,072,000 bytes | `/home/user/runs/kq/nobar.txt`; its files are not on disk |
| KC: a match on the window's own bytes laid over W at 5 bytes | **1.501841** against 1.512136, 0.010295 ± 0.001583, ratio 6.50; its gain from far places over the table's 0.019494, ratio 6.69; both bars met; the eight weights by length of match in `/home/user/runs/kc/lambdas.txt` | first 3,072,000 bytes | `/home/user/runs/kc/read.txt`; `engine/kernel/reason/KC_RESULTS.md` on lane/kc `5daea8a8` |
| KC on the scoring text read as one stream, no bar | 1.465682 to 1.406146 bits a byte at a reach of 1,024 bytes, 1.404578 at 65,536; 423,078 and 456,234 bytes a second against the table alone's 1,400,451 | native, one core | `/home/user/runs/kc/stream.txt` |
| the module this tier forks | `kernel_rsn.wasm`, the water cube's code fragments and the process, 578 pages, sha256 `e791058e...0317ec`, 82,560 bytes; gate 6 of 6 and 24 of 24 planted faults caught with the stand-in | | `engine/kernel/src_rsn/00_memory.wat`, `pinsrsn.sha256`; `/home/user/briefs/CONTEXT.md` |
| the kernel in WebAssembly here | 1.3 × 10⁹ multiply-adds a second; the process at `k` = 30, 63,556 to 156,722 bytes a second | Node v22.24.0, one core | `REASON.md` part 6.3 |
| a logarithm in WebAssembly with its referee | `cell_ln`, section 3 of `src_cell/00_cell.wat`; `holon-kernel-ref/src/cell.rs`, `ln` | | in the tree |
| a referee by bits, pins, a gate that forms its invariants again in whole numbers, a plant for every test | 105 of 105 planted faults caught over five tiers; the flow's five ledgers 0 after 12,352,826 calls | | `BUILD_MODE.md` sections 4, 6 and 10 |

**The spine.** No theorem of the spine sizes this tier; the arithmetic of part 2.3 does. The ledger of T3 has the
form of `ScenePopulation.pop_comp` (`lean/CIRISHolon/ScenePopulation.lean`, line 74: a population taken through one
map and then another is the population through the composite): the counts at length `l` of the events that have a
context at `l + 1` are the population of length `l + 1`'s counts under the map that drops the oldest byte, and
dropping two bytes is one map. The counts banked at the segments' first places are what no such map carries, and T3
forms them apart. The build checks no Lean.

### 2.2 Lines being read, and what in this brief changes with each answer

| line | where it stands | what changes |
|---|---|---|
| KE | read; bar met by D and K | taken: K is a reading of the kernel, and the page reads it. Were a later read to reverse it, the page reads W and nothing else moves |
| KQ | its builder printed the bar met by `C` = 6, 7 and 8; its two files at each length are on disk and read back bit for bit (`/home/user/runs/kq/pack.txt`); its results file and its second reads are owed | taken: the page's table is KQ's pair at `C` = 8 within 4,400,248 bytes, read by K in place. Reversed, the page's table is KN's cut at 7 bytes read by W (1.3723) |
| KC | read; both bars met | taken: the match is a layer of the reading. Its weights were set on W's 5-byte table; on KQ's table the match is line CN7 |
| KM | its builder printed the mix met (1.4509, ratio 14.89) and the gate missed (ratio −4.46); checks owed | by KM's row, the arm's addition is spread over the places and a hand-over is placed by a period (M6's 127, 15, 5, 1). `n_ent` stays an export for the period's alternative; no call of part 3 is placed by the entropy |
| KT | unread | met: the page's slot for part 2 is the process on this table, and its read-out is added to `log DIST`. Missed: KG is defined and run, and the slot waits on it |
| KG | its builder read two cells, checks owed (`/home/user/runs/kg/score_r8.txt`, `score_r16.txt`, `paired_bar_r8.txt`, `paired_bar_r16.txt`, `paired_control_r8.txt`, `paired_control_r16.txt`): `r` = 8 2.3694 and `r` = 16 2.2098, each over the counted table in the same bytes held (by 0.4641 ± 0.0084 and 0.3171 ± 0.0077) and under KD's control 2.7242 (by 0.3548 ± 0.0055 and 0.5144 ± 0.0065); `r` = 32 and the whole map being read | met at `r` = 32 or the whole map: part 2's map is chosen by the byte; the slot's call is KG's step. Missed at all four: by KG's row the process stays off the frontier alone and KT is run with KG's map at the rank that read lowest. Either way nothing in part 1 moves: the slot takes the 256 log-probabilities |
| KR | being built (lane/kr; `/home/user/runs/kr/` holds its reproduction of KQ's cell); bar written at `5b94ac68` before any read: under KQ's 1.3211 within 4,400,248 bytes by three standard errors | met: the page's table is KR's pair, the same two files, the same `n_open`, reading and pins of shape; task 1 writes KR's pair, T0 and T9 take its digests and its bits, and the 4,400,248-byte script of T9 reads it. Missed: KQ's pair stays |
| KZ | being built (lane/kz; `/home/user/runs/kz/` holds its reproduction of KQ's cell); two bars written at `5b94ac68`: KQ's cut in two thirds of its bytes read back bit for bit, and the bits under 1.3211 within 4,400,248 bytes | the bytes met: the shipped form is KZ's tree, not KNT1. Part 3.2's block of a context in a packed file becomes the tree's descent, part 3.3's KNT1 checks in `n_open` become the tree's, `NA` and `NB` are summed from its entries, and the scripts `pair` and `packed_c3`, their pins and T7 are written again on the tree; KNT1 stays for `n_merge` of KN's 5-byte base. The bits met too: the page's table is KZ's within 4,400,248 bytes. Both missed: KNT1 stays |
| KV | its builder printed the bar met, checks owed (`/home/user/runs/kv/bar.txt`): at `C` = 8 within 4,400,248 bytes the table counted on the whole file reads 1.3211, on its first half 1.3273, half less whole 0.0062 ± 0.0018, ratio 3.34; the curve's other cells (2,430,910 and 4,861,820 bytes) being read | taken: more text is counted for the same download. By KV's pursuit row the table is counted on 2 and 4 times the text, its bar written then, and once that read stands the page's table is the one counted on it (task 2 and T0, T9 take its digests and bits). Part 7.2 states the text a language needs from KV's curve when the curve is read, and asks a general text beside the strings where a language's strings are under that size (question 12) |
| KA | being read | met: a small arm on the table is part 2 of the page, and its forward runs beside `n_dist` |
| KW | being built: the packed table compiled from Rust to WebAssembly, timed by KS's procedure | read: its rates are this brief's budget on this machine beside CN2 and CN3 (pursuit row KW). Under its bar of 100,000 bytes a second: a hashed layout is read against KNT1 before this brief fixes a file (KW's row) |

### 2.3 The arithmetic that sizes it

- **Entries.** On the first 3,072,000 bytes, 381,747 at `C` = 5 and 783,436 at 6; on the whole file, 743,317 at 5.
  KN's cuts within 4,400,248 bytes hold 365,701 to 809,137 (by whole contexts 614,364 to 809,137;
  `/home/user/runs/kn/pursuit.txt`). A live form of `2^20` slots held to seven eighths
  (917,504 entries) holds every one of these and refuses the whole file at 6 (1,746,684).
- **No probability is subnormal.** This bound keeps the page alive: `cell_ln` executes `unreachable` on any `x` under
  `2^-1022` (`src_cell/00_cell.wat`, section 3), a trap that ends the instance. The least `p` is a byte seen at no
  length: at most nine escapes, one a length, times `2^-8`. Under W an escape is `u / (n + u) ≥ 1 / (2^32 + 256) >
  2^-33`, so `p > 2^-305`. Under K an escape is `γ / a(s)` with `a(s) < 2^32` and `γ` at least the least discount; a
  discount is 0.5, `Y = n1 / (n1 + 2 n2) > 2^-34`, or `D1`, `D2`, `D3` after the range check, each a positive
  difference of f64 numbers near 1, 2 or 3 and so at least `2^-53`; an escape is then at least `2^-85` and `p ≥
  2^-773`. The match multiplies by `1 − λ ≥ 1/20 > 2^-5`: `2^-778`. Every bound is far above `2^-1022`.
- **Counts never wrap.** Every `n(s)` is at most the bytes counted, which the kernel holds under `2^32` (code 4), so
  every count fits 32 bits and every sum of counts is an exact f64.
- **The reading closes within a bound derived now.** In exact arithmetic each reading's 256 values sum to 1 (for K
  with the f64 discounts as they stand, because every discount is at most its count: `Σ_x max(a(s,x) − D, 0) = a(s) −
  γ(s)`). In f64, W rounds each value three times a length (a product, a sum, a quotient); K nine times (the
  subtraction of the discount, the five operations of `γ`, then a product, a sum and a quotient); every term is
  positive, so a value's relative error is at most the sum of its roundings over at most nine lengths. The sum of 256
  values in byte order adds `255 · 2^-53`. So `|Σ_v DIST[v] − 1|` is at most `(27 + 255) · 2^-53 = 282 · 2^-53 =
  3.13e-14` under W and `(81 + 255) · 2^-53 = 336 · 2^-53 = 3.73e-14` under K. The match adds three roundings a value
  (`1 − λ`, the product, the sum at `b*`): 285 and 339 times `2^-53`.

### 2.4 RATCHET's milestone, read against this tier

`/home/user/ratchet/study/milestones/REASONING_TIER.md`: a tier "carries some totals upward, banks the rest, and posts
every hand-over to a ledger that closes"; "coarsen then refine returns the state by bits, or within a bound derived
before the run"; "a hand-over that would split a closed record is refused and counted".

Where the table meets those words. (1) The counts close in whole numbers: at every context `n(s) = Σ_x n(s, x)`; at
every length the counts sum to the events counted there; between lengths `n(s, x) − Σ_y n(y s, x)` is the count of
counted segments that begin with `s x` at a place at or after their first counted place, so what the longer context
does not carry is banked at the segments' first places and nowhere else (test T3). (2) A segment is the closed record,
and the kernel keeps a ledger of them: `n_end` writes each counted segment's row (its FNV-1a 64, its first counted
place, its length), and `n_take` names one row and takes out exactly those bytes; a take-out whose bytes are not the
row's, a row taken out twice, or an event not in the table is refused and counted (code 6). A prefix of a counted
segment, or a text never counted, cannot be taken out. (3)
Count then take out returns memory by bits (T4). (4) The reading's hand-over, the escape from a longer context to a
shorter one, closes within the bound of part 2.3 (T5).

Where it does not. The escape hands a share of probability to the shorter context, not a bank of state, and it runs
from the sparser count to the denser, the reverse of the milestone's upward hand-over. In f64 the reading closes
within a bound and not to the unit; an integer reading closes to the unit, and its price is line CN6.

## 3. How it is built

### 3.0 Choices made here

Each is a decision the record does not force; the other sound answer is a question in part 10.

1. **The tier forks `kernel_rsn.wasm`**: its seven fragments unchanged, plus `src_cnt/00_memory.wat` and
   `src_cnt/9g_count5.wat`, built by `build_cnt.sh` into `kernel_cnt.wasm`. Part 2 reads `DIST` at every byte; in one
   module that read is a load from a known address, across two it is 2,048 bytes through the host.
2. **The reading is f64 in a stated order.** Every number on the record is formed in f64 by these formulas, and the
   parts above add log-probabilities in f64. WebAssembly's add, multiply and divide are IEEE-rounded and its one
   logarithm is `cell_ln` with its referee, so Rust and WebAssembly agree by bits.
3. **One formula for one byte and for the whole distribution.** `n_prob(x)` is `DIST[x]` by bits. W is formed in the
   order of `ntable::NTable::prob` and `nescape::Escape::interp` (`t = u · p; t = nx + t; t / (n + u)`);
   `ntable::NTable::dist` rounds in another order (`u · p / d + n / d`, lane/kn `src/ntable.rs` lines 116 to 133) and
   is not followed.
4. **The live form is an ordered hash table with one layout for one set of counts** (Amble and Knuth 1974; Blelloch
   and Golovin 2007). Taking a text out restores memory byte for byte, a refused call rolls back exactly, and the gate
   forms the layout again from the counts.
5. **The home slot hashes the context and its length, not the byte.** A context's records then stand in one block
   ordered by byte: one probe and one scan read `n(s)`, `u(s)` and every byte.
6. **K's counts are kept live, in whole numbers.** Each record carries its continuation count (at most 256, two
   bytes), and the words carry each length's counts of counts. Both are functions of the set of counts, so take-out
   and the canonical layout hold for K as for W.
7. **Capacity is fixed by the module**: `2^20` slots, memory declared at least and at most alike, as every certified
   module declares it. A table that grew would change its layout with its size.
8. **The packed form is read in place and written by the referee.** Reading the download in place costs a copy and a
   check; building the live form from it costs an insert for each entry. KNT1 is written by `ntable::pack`, KQ's pair
   by `nprune`, and the referee writes the same bytes.
9. **The segment is the unit of counting and of taking out**, `ntable::count`'s rule with its first counted place
   `j0`: a context never reaches across a segment's edge. The kernel keeps the segments in a ledger of 1,536 rows on
   the words page, and a take-out names a row and hands over that row's bytes whole, in one call.
10. **The prediction is a byte in every script.** A character's probability is the product of its bytes'
    probabilities, so one table serves every script with no alphabet fixed beforehand (3,163 distinct characters in
    U1's Chinese training block, part 7). A context counted in whole characters is read first in the referee (line
    U-CHAR) and enters the kernel only on its bar.

### 3.1 The module and its memory

`kernel_cnt.wasm` = `src_cnt/00_memory.wat`, `src_s5/99_water5.wat`, `src_s5/9a_table5.wat`, `src_s5/9b_table5b.wat`,
`src_s5w/9c_walk5.wat`, `src_s5t/9d_clock5.wat`, `src_rsn/9f_reason5.wat`, `src_cnt/9g_count5.wat`, assembled by
`build_cnt.sh` as `build_rsn.sh` assembles rsn. `src_cnt/00_memory.wat` is `src_rsn/00_memory.wat` with
`(memory (export "memory") 1172 1172)` and four globals more. Every address under `0x2420000` (578 pages) is rsn's,
and `9g_count5.wat` reads and writes none of it. It calls `$m_fnv_on` of `99_water5.wat` and carries `$n_ln`, the text
of `cell_ln` with its name changed. All arithmetic is f64 or integer, one operation at a time, no fused multiply-add,
every sum in the order written.

| global | address | pages | what |
|---|---|---:|---|
| `$CNT` | `0x2420000` | 1 | the words, `DIST`, `ENT`, the match's history, the segment ledger |
| `$CIN` | `0x2430000` | 16 | the input: the bytes a feed counts or takes out |
| `$CFILE` | `0x2530000` | 320 | files: a KNT1, KQ's pair, or a CNT1 |
| `$CTAB` | `0x3930000` | 257 | the live form: `2^20 + 4,096` slots of 16 bytes |

The module ends at `0x4940000`: 1,172 pages, 76,808,192 bytes, under the flow's 1,179.

**The words**, from `$CNT`, little-endian:

| offset | type | what |
|---|---|---|
| 0 | i32 | `law` (0 or 1) |
| 4 | i32 | `C`, the live form's longest context, 0 to 8 |
| 8, 12 | i32 | `why`, the last refusal's code; `refusals`, their count |
| 16 | i32 | `seg`: 0 none open, 1 counting |
| 20 | i32 | `j0`, the open segment's first counted place |
| 24 | i32 | `src`: 0 the live form, 1 the packed form |
| 28 | i32 | `alen`, the length of file A in `$CFILE` (0 with none) |
| 32 | i32 | `aC`, file A's longest context |
| 36 | i32 | `m`, the occupied slots |
| 40 | i64 | `j`, the place in the open segment |
| 48 | i64 | `ring`, the open segment's last 8 bytes, the newest least significant |
| 56 | i64 | `hring`, the reading history's last 8 bytes, the newest least significant |
| 64 | i32 | `hseen`, bytes pushed since `n_rreset`, at most 8 |
| 68 | i32 | `rd`: 0 W, 1 K |
| 72 | 9 × i64 | `TOT[0..8]`, the events counted at each length |
| 144 | i32 | `reach`, the match's reach, 0 (off) to 1,024 |
| 148 | i32 | `mseen`, bytes pushed since `n_rreset` |
| 152 | i64 | `mk`, the match's eight weights, 5 bits each, bin `b` at bits `5(b − 1)` |
| 160 | i32 | `boff`, file B's offset in `$CFILE`, a multiple of 8 |
| 164 | i32 | `blen`, file B's length (0 with none) |
| 168 | i32 | `bC`, file B's longest context |
| 172 | i32 | `mm`, the last read's match length |
| 176 | i32 | `mb`, the last read's matched byte, −1 with none |
| 180 | i32 | `nseg`, the ledger's rows written since `n_law`, at most 1,536 |
| 184 | i64 | `sh`, the open segment's FNV-1a 64 so far, from `0xcbf29ce484222325`, over its bytes in order |
| 192 | 9 × 4 × u64 | `NR[l][i]`: records of the live form at length `l` with `cnt = i`, `i` = 1 to 4 |
| 480 | 9 × 4 × u64 | `NK[l][i]`: records at length `l` with continuation count `κ = i` |
| 768 | 9 × 4 × u64 | `NA[l][i]`: file A's entries at length `l` with count `i` |
| 1,056 | 9 × 4 × u64 | `NB[l][i]`: file B's |
| 1,344 | i64 | `khring`, `hring` at the mark |
| 1,352 | i32 | `khseen`, `hseen` at the mark |
| 1,356 | i32 | `kmseen`, `mseen` at the mark |
| 1,360 | i32 | `marked`: 1 while a mark is set |
| 1,376 | 32 bytes | the digest's staging area: a field not contiguous in memory is copied here, little-endian, and hashed from here |
| 2,048 | 256 × f64 | `DIST`, the last distribution |
| 4,096 | 9 × 2,064 | `ENT`: for each length, i32 `found`, i32 `u`, i64 `a`, then `u` pairs of i32 byte and i32 count, in byte order: the counts the reading reads at that length. Under W every record of the block, its `cnt`; under K the records with `a > 0`, `a` being `cnt` at the top length `c'` and `κ` below it (a record with `κ = 0` is not a pair); `u` the pairs, `a` their sum |
| 24,576 | 2,048 bytes | `MH`, the match's history, a ring: byte `t` of the history at `24,576 + (t mod 2,048)` |
| 28,672 | 1,536 × 24 bytes | the segment ledger, row `r` at `28,672 + 24 r`: u64 the segment's FNV-1a 64, u32 its `j0`, u32 its length in bytes, i32 `live` (1 counted, 0 taken out), 4 zero bytes. It ends at byte 65,536, the page's end |

**A slot**, 16 bytes at `$CTAB + 16 i`: bytes 0 to 7 `ctx`, a u64; byte 8 `l`; byte 9 `x`; bytes 10 and 11 `κ`, a
u16, the count of bytes `y` with a record `(l + 1, y·ctx, x)`, 0 at `l = C`; bytes 12 to 15 `cnt`, a u32. An empty slot
is 16 zero bytes; an occupied slot has `cnt ≥ 1`. `ctx` is the context's bytes as a big-endian number, the oldest the
most significant (`ntable::ctx_key`): `0` at `l = 0`, `ring & (2^(8l) − 1)` for `l` = 1 to 7, `ring` at 8. `y·ctx` is
`y · 256^l + ctx`.

**The home slot**: `z = ctx + (l + 1) · 0x9E3779B97F4A7C15`; `z = (z ^ (z >> 30)) · 0xBF58476D1CE4E5B9`;
`z = (z ^ (z >> 27)) · 0x94D049BB133111EB`; `z = z ^ (z >> 31)`, every operation on 64 bits, wrapping (SplitMix64's
finish); `home = z >> 44`.

**The canonical layout.** Records are ordered by `(home, l, ctx, x)`, each unsigned, the first that differs deciding.
With `r_0 < ... < r_(m−1)` the occupied records, `slot(r_0) = home(r_0)` and `slot(r_i) = max(home(r_i),
slot(r_(i−1)) + 1)`; every other slot is empty. The table is full when a set of records would put `r_(m−1)` at slot
`2^20 + 4,096` or past it, or when `m > 917,504`. The kernel keeps this layout after every call, the referee computes
it, and the gate forms it again.

### 3.2 The order of every operation

**Find** `(l, ctx, x)`: `h = home(l, ctx)`, `i = h`; while slot `i` is occupied and its record is less than
`(h, l, ctx, x)`, `i = i + 1`. The record is at `i` when slot `i` holds `(l, ctx, x)`; otherwise `i` is where it goes.

**Counts of counts.** Whenever a record's `cnt` goes from `a` to `b`, `NR[l][a]` falls by 1 if `a` is 1 to 4 and
`NR[l][b]` rises by 1 if `b` is 1 to 4. The same for `κ` and `NK`.

**Add 1 to `(l, ctx, x)`**: find. If there, `cnt = cnt + 1`. If not: `e` is the first empty slot at or after `i`;
code 5 if `e ≥ 2^20 + 4,096` or `m = 917,504`; else copy slot `e − 1` to `e`, down to `i` to `i + 1`, write
`(ctx, l, x, κ = 0, cnt = 1)` at `i`, `m = m + 1`, and when `l ≥ 1` add 1 to `κ` of `(l − 1, ctx mod 256^(l−1), x)`.

**Take 1 from `(l, ctx, x)`**: find; code 6 unless it is there. `cnt = cnt − 1`. If `cnt = 0`: when `l ≥ 1` take 1
from `κ` of `(l − 1, ctx mod 256^(l−1), x)`; then delete: `q = i`; while slot `q + 1` is under `2^20 + 4,096`, occupied,
and its record's home is at most `q`, copy slot `q + 1` to `q`, `q = q + 1`; zero slot `q`; `m = m − 1`.

**One byte `b` at segment place `j`.** Counting: for `l = 0 .. C` ascending, when `j ≥ l` and `j ≥ j0`, add 1 to
`(l, ctx_l, b)` and `TOT[l] = TOT[l] + 1`; then `sh = (sh ^ b) · 0x100000001b3` on 64 bits, wrapping. Taking out:
the same events for `l = C .. 0` descending, each a take, `TOT[l] = TOT[l] − 1`. Then `ring = (ring << 8) | b`,
`j = j + 1`. Ascending on a count, the shorter record is there before a longer one names it; descending on a take, a
record's `κ` is 0 before its `cnt` reaches 0.

**Add `a` to `(l, ctx, x)`** (a merge's step, one a record): find. If there, `cnt = cnt + a`, `NR[l]` moved from the
old count's bin to the new one's. If not, insert as an add of 1 does, with `cnt = a`, `NR[l][a]` raised when `a` is 1
to 4, and `κ` of the shorter record raised by 1, once. Taking `a` is the reverse: code 6 unless the record is there
with `cnt ≥ a`; `cnt = cnt − a`, the bins moved, and at 0 the shorter `κ` lowered by 1 and the record deleted.

**A refused call rolls back**: the events it applied are undone in reverse order and the words it changed are put
back. Because the layout and every `κ`, `NR` and `NK` are functions of the counts, memory is then the bytes it was
before the call but for `why` and `refusals`.

**The block of a context `(l, ctx)`** in the live form: from slot `home(l, ctx)` skip records less than
`(home, l, ctx, 0)`; the block is the following records with that `l` and `ctx`, in byte order. In a packed file: as
`ntable::Packed::find` and `span`, a binary search of the key in length `l`'s keys (`lo = 0`, `hi = nctx`,
`mid = (lo + hi) / 2`), then `start[i] .. start[i + 1]` and `total[i]`. Widths as the directory gives them.

**The reading depth** `c' = min(c, L, hseen)` with `L` = `C` on the live form, `aC` on a packed file. The context of
length `l` is the last `l` bytes of `hring`.

**W**, on the live form or on a single KNT1: `DIST[v] = 1/256` (`0x3F70000000000000`) for every `v`; for `l = 0 .. c'`,
when the block exists, with `n` its sum of counts and `u` its records, for `v = 0 .. 255`:
`t = f64(u) · DIST[v]; t = f64(n(s, v)) + t; DIST[v] = t / (f64(n) + f64(u))`, `n(s, v) = 0` for a byte not in it.

**K's discounts** of a length, from its four counts of counts `[n1, n2, n3, n4]` (as `nescape::Disc::from_counts`):
if `n1 = 0` or `n2 = 0`, `D = [0.5, 0.5, 0.5]`; else `Y = n1 / (n1 + 2.0 · n2)`; if `n3 = 0`, `D = [Y, Y, Y]`; else
`D1 = 1.0 − 2.0 · Y · n2 / n1`, `D2 = 2.0 − 3.0 · Y · n3 / n2`, `D3 = 3.0 − 4.0 · Y · n4 / n3` (left to right), and
unless `0 < D1 ≤ 1`, `0 < D2 ≤ 2` and `0 < D3 ≤ 3`, `D = [Y, Y, Y]`. `D(0) = 0`, `D(1) = D1`, `D(2) = D2`, `D(k) = D3`
for `k ≥ 3`.

**K on the live form** (as `nescape::Escape::kneser_ney`): `DIST[v] = 1/256`; for `l = 0 .. c'`: the counts read are
`a(s, x) = cnt` with the discounts of `NR[l]` at `l = c'`, and `a(s, x) = κ` with the discounts of `NK[l]` below it.
Over the block, records with `a = 0` skipped: `a(s)` their sum (u64), `N1`, `N2`, `N3+` the records with `a` = 1, 2 and
3 or more, and `ax[x] = max(f64(a) − D(a), 0.0)` (0 for a byte not in the block). When `a(s) = 0` the length is passed.
Else `γ = D1 · f64(N1) + D2 · f64(N2) + D3 · f64(N3+)` (left to right) and for `v = 0 .. 255`:
`DIST[v] = (ax[v] + γ · DIST[v]) / f64(a(s))`.

**K on KQ's pair** (as `nprune::dist_with`): file A holds the counts K reads at lengths 0 to `aC`, file B the plain
counts at lengths 0 to 3, each with its discounts from `NA` and `NB`. With `h = hseen` and `c'` as above: when
`h ≥ aC` every length is read on file A; when `h ≤ 3` the top length `c'` is read on file B and every length under it
on A; when `4 ≤ h < aC` every length is read on A. The arithmetic is K's above; a context not in its file passes.

**The match** (as `nmatch`), when `reach > 0` and `mseen ≥ 2`: with `t = mseen` and history bytes `h_1 .. h_t` in
`MH`, for `j = t − 1` down to `max(1, t − reach)`: `L` is the length of the longest common run ending at `j` and at
`t`, at most 16 and at most `j`; when `L` exceeds the best so far it becomes the best, with `b* = h_(j+1)`. `mm` is
the best (0 with none) and `mb` its `b*`. The bin of `mm` is 0; 1; 2; 3; 4; 5 to 6; 7 to 8; 9 to 12; 13 to 16. With
`k` the bin's weight from `mk` (0 at bin 0), `λ = f64(k) / 20.0`, and for `v = 0 .. 255`:
`DIST[v] = λ · [v = mb] + (1.0 − λ) · DIST[v]`, `[v = mb]` being 1.0 or 0.0.

**One byte's probability** is the value at `x` of the distribution formed as above, with only that value's
operations made; its bits are `b = (−ln p) / LN2`, `LN2` the f64 `0x3FE62E42FEFA39EF`, `ln` being `$n_ln`.
**The entropy**: `acc = 0`; for `v = 0 .. 255`, `acc = acc + DIST[v] · ln(DIST[v])`; `H = (−acc) / LN2`.

### 3.3 The calls

Every call checks, in this order: code 1 unless `law = 1` (but `n_law`, `n_load`, `n_open`, `n_close`, `n_rreset`,
`n_push`, `n_mark`, `n_back`, `n_read`, `n_match`, `n_ent`, `n_why`, `n_digest`, and reads with `src = 1`); code 3 when
a segment is open and the call needs none (`n_begin`, `n_take`, `n_merge`, `n_save`, `n_load`, `n_law`) or none is open
and it needs one (`n_feed`, `n_end`); code 2 on an argument out of range; then its own. A refusal returns 0 (or −1.0
from a call that returns an f64), adds 1 to `refusals`, stores the code in `why`, and changes no other byte. Every
parameter is an i32 but `mk`, an i64; the type each call returns is in the second column.

| call | returns | what it does | its own refusals |
|---|---|---|---|
| `n_law(C)` | i32 | `0 ≤ C ≤ 8`. Zeroes every slot, `TOT`, `NR`, `NK`, `NA`, `NB`, `ring`, `j`, `j0`, `sh`, `m`, `nseg` and the ledger's rows; `seg = 0`, `src = 0`, `alen = 0`, `blen = 0`, `aC = 0`, `bC = 0`, `law = 1`; returns 1 | |
| `n_begin(j0)` | i32 | `j0 ≥ 0`. `seg = 1`, `j0`, `j = 0`, `ring = 0`, `sh = 0xcbf29ce484222325`; returns 1 | 5 when `nseg = 1,536` |
| `n_feed(len)` | i32 | `0 ≤ len`, `j + len ≤ 1,048,576` (a segment is at most `$CIN`'s 1,048,576 bytes, so that `n_take` can hand it over whole). Counts `$CIN[0 .. len)` as the next bytes of the open segment; returns 1 | 4, checked before any event: `TOT[0]` plus the call's bytes at places `≥ j0` exceeds `2^32 − 1`; 5 when full. On 5 the call rolls back, `j`, `ring` and `sh` included |
| `n_end()` | i32 | writes ledger row `nseg`: `sh`, `j0`, `j`, `live = 1`; `nseg = nseg + 1`; then `seg = 0`, `j = 0`, `j0 = 0`, `ring = 0`, `sh = 0`; returns the row's number plus 1 | |
| `n_take(r)` | i32 | `0 ≤ r < nseg`. The host has written the row's bytes at `$CIN[0 .. len)`, `len` the row's length. Checks, before any event, that the row is live and that the FNV-1a 64 of those bytes is the row's; then takes them out with the row's `j0`, place by place from `j = 0` as part 3.2 says, the ring from 0; `live = 0`; returns 1. `j`, `j0`, `ring` and `sh` are 0 before and after | 6 when the row is not live, the bytes' hash is not the row's, or an event is not there; on an absent event the call rolls back |
| `n_rreset()` | i32 | `hring = 0`, `hseen = 0`, `mseen = 0`, `marked = 0`; returns 1 | |
| `n_push(v)` | i32 | `0 ≤ v ≤ 255`. `hring = (hring << 8) \| v`, `hseen = min(hseen + 1, 8)`, `mseen = mseen + 1`, then byte `mseen` of the history is `v`, at `MH + (mseen mod 2,048)`; returns 1. With `reach` at most 1,024 and a run at most 16, every byte a match reads is still in the ring | |
| `n_mark()` | i32 | `khring = hring`, `khseen = hseen`, `kmseen = mseen`, `marked = 1`; returns 1 | |
| `n_back()` | i32 | `hring = khring`, `hseen = khseen`, `mseen = kmseen`; the mark stays; returns 1. `MH` is not copied: bytes pushed after the mark overwrite ring slots `kmseen + 1` onward, and while at most 1,023 bytes are pushed past the mark none of those slots is one a match from the mark reads | 3 when `marked = 0`; 2 when `mseen > kmseen + 1,023` |
| `n_read(rd)` | i32 | `rd` 0 or 1; returns 1 | 8 when `src = 1` and the open file is not of that reading (one KNT1 is W's, a pair is K's) |
| `n_match(reach, mk)` | i32 | `0 ≤ reach ≤ 1,024`, each weight at most 19; returns 1 | |
| `n_prob(x, c)`, `n_bits(x, c)` | f64 | `0 ≤ x ≤ 255`, `c ≥ 0`. The byte's probability, or its bits, on `src` by `rd`, with the match when `reach > 0` | 8 when `src = 1` and no file is open, or the open file is not of the reading `rd` |
| `n_dist(c)` | i32 | `c ≥ 0`. Writes `DIST`, `mm`, `mb`; returns 256 | 8 as above |
| `n_ent()` | f64 | the entropy of `DIST` in bits | |
| `n_ctx(c)` | i32 | `c ≥ 0`. Writes `ENT` for `l = 0 .. c'` (zero headers for a context with no block) and zeroes the headers above; returns `c' + 1` | 8 as above |
| `n_src(form)` | i32 | 0 or 1; `src = form`; returns 1 | 1 for form 0 with no law; 8 for form 1 with no file open |
| `n_open(alen, boff, blen)` | i32 | `16 ≤ alen`, `boff ≥ alen` and a multiple of 8, `boff + blen ≤ 20,971,520`, `blen` 0 or at least 16. Checks file A, and file B when `blen > 0`, as KNT1 (below), B with `bC ≤ 3`; forms `NA` and `NB` in one pass over each; `src = 1`; returns 1. The host does not write `$CFILE` while a file is open | 3 when a file is open; 7 when a file is not well formed |
| `n_close()` | i32 | `alen = 0`, `blen = 0`, `boff = 0`, `aC = 0`, `bC = 0`, `NA` and `NB` zeroed, `src = 0`; returns 1. From here `$CFILE` is the host's to write | |
| `n_merge(len, sign)` | i32 | `16 ≤ len ≤ 20,971,520`, `sign` 1 or −1. Checks `$CFILE[0 .. len)` as KNT1, with `aC ≤ C` and, at every length `l ≥ 1`, each entry `(s, x)` having its entry `(s′, x)` at `l − 1`, `s′` being `s` less its oldest byte; then adds (or takes) each entry to the live form as one step, part 3.2's add (or take) of `a`, lengths ascending (descending to take), contexts ascending, bytes ascending; `TOT[l]` with the sum of the counts at `l`; returns 1 | 3 when a file is open (`alen > 0`); 7 when the file is not well formed or an entry's shorter entry is missing; 4, 5, 6 as `n_feed`'s and `n_take`'s, with the roll-back |
| `n_save()` | i32 | writes CNT1 at `$CFILE`, then `alen = 0`, `blen = 0`, `src = 0`, `NA` and `NB` zeroed; returns its length, `96 + 24 nseg + 20 m` | |
| `n_load(len)` | i32 | `96 ≤ len ≤ 20,971,520`, and the live form empty (`m = 0`). Checks `$CFILE[0 .. len)` as CNT1 (below) but for the `κ` values, before any write; then the words `n_law` zeroes are zeroed, `C`, `TOT`, `nseg` and the ledger's rows are set, each record is copied to its slot, and `NR` and `NK` are formed; then the `κ` check: for each record at `l ≥ 1` its shorter record `(l − 1, ctx mod 256^(l−1), x)` is found and its `κ` lowered by 1, every `κ` is then 0, and a second pass raises them back; `law = 1`; returns 1. On a failed `κ` check every slot and word it wrote is zeroed again, which is the empty table it started from | 3 when `m > 0`; 7 |
| `n_digest()` | i64 | the table's digest: FNV-1a 64 from `0xcbf29ce484222325` over `C` as a u32, `m` as a u32, `TOT[0..8]` as nine u64, `NR` and `NK` as 36 u64 each, then for each occupied slot in increasing index its index as a u32 and its 16 bytes; every field little-endian. `TOT`, `NR` and `NK` are hashed in place by `$m_fnv_on`; `C`, `m` and each slot's index and bytes go through the staging area. The ledger is not in the digest: a counted and taken-out piece leaves the digest it found | |
| `n_why()` | i32 | the last code | |

**CNT1**, little-endian: `CNT1`; u32 `C`; u32 20; u32 `m`; `TOT[0..8]` (bytes 16 to 87); u32 `nseg` (bytes 88 to 91);
4 zero bytes; then `nseg` ledger rows of 24 bytes as the words page holds them; then `m` records of 20 bytes, a u32
slot index and the slot's 16 bytes, in increasing index. `n_load` accepts it only when the magic, `C ≤ 8`, the 20,
`m ≤ 917,504`, `nseg ≤ 1,536` and `len = 96 + 24 nseg + 20 m` hold; every row's `live` is 0 or 1 and its 4 last bytes
zero; every index is under `2^20 + 4,096`; every record has `cnt ≥ 1`, `l ≤ C`, `ctx < 256^l`; the records are in
increasing `(home, l, ctx, x)` at the canonical slots; each `TOT[l]` is the sum of the counts at `l`, zero above `C`;
and every `κ` equals the count of records `(l + 1, y·ctx, x)`, checked after the copy as `n_load` says. The longest
CNT1 is `96 + 36,864 + 18,350,080 = 18,387,040` bytes, under `$CFILE`'s 20,971,520.

**KNT1** is `ntable::LAYOUT`. A file is well formed when: the magic; its longest context at most 8; the directory
inside the file; for each length the key width 4 for `l ≤ 4` and 8 above, the two other widths 1, 2 or 4, every array
offset a multiple of 8, inside the file and after the one before it; keys strictly increasing and under `256^l`;
`start[0] = 0`, `start` strictly increasing, `start[nctx] = npairs`; bytes strictly increasing within a context; every
count at least 1; every `total` the sum of its context's counts; at length 0 at most one context, of key 0.

### 3.4 The referee, the kernel, and how they are held equal

**The referee** is `engine/crates/holon-kernel-ref/src/count.rs`: the 24 calls on structures of its own, the counts in
a `BTreeMap<(u8, u64, u8), u32>`, the ledger as a vector of rows, `κ`, `NR` and `NK` formed again from the map whenever they are read, the files as
byte vectors. It does not shift records: it computes the canonical layout from the map whenever a slot is read (for
the digest, for CNT1 and to decide code 5). A counting call only adds records, and a canonical layout only moves
records later when one is added, so a counting call is full exactly when its final set is; the referee applies a call
to a copy and refuses on the copy's state. Its reading follows part 3.2's order; its `ln` is `cell::ln`. It writes
KNT1 with `ntable::pack`'s bytes and KQ's pair with `nprune`'s.

Its test file `tests/kernel_cnt_ref.rs` checks it against the record's own code, which computes the same things
another way (a dev-dependency on `holon-reason-train`): counts by sorting (`ntable::count`) against counts by a map;
W against `ntable::NTable::prob`; K against `nescape::Escape::dist` with reading K; K on the pair against
`nprune::dist_with`; the match against `nmatch::kc_dist` with `match_plain`. Each by bits, at every place.

**The kernel equals the referee after every call** of every script, every pinned field, no tolerance (`BUILD_MODE.md`
rule 1). The pins hold, after each call: the return, `why`, `refusals`, and the FNV-1a 64 of the words page (bytes 0
to 1,375, `why` and `refusals` read as zero). After a call that can change `$CTAB` or the ledger (`n_law`, `n_feed`,
`n_end`, `n_take`, `n_merge`, `n_load`) they add `n_digest()` and the FNV-1a 64 of the ledger's `24 nseg` bytes; after
`n_dist` the FNV-1a 64 of `DIST`; after `n_ctx` that of `ENT`; after `n_save` that of the file. A push or a read is
pinned by its return and those hashes, never by a digest of the whole table: the script `stream` pins 10,000 pushes,
and a digest at each would hash some 10 MB of slots 10,000 times.

**The scripts**, eleven: `abra` (`abracadabra`, `C` = 3, W and K, every read at every place); `edges` (`hello world` counted as one
segment and as two; `n_take` of the one segment's row handed `hello ` alone, of a row handed the other text, of a row
already taken out, and of a row number never written: code 6 each, no byte changed; `hell` counted after `hello` and
taken out by its own row: accepted, and the table is `hello`'s); `windows` (three windows of 129 bytes,
`j0` = 1); `both_orders` (A, B, take B; B, A, take B; take A after
each); `refusals` (every code; code 4 on a CNT1 loaded with
`TOT[0] = 2^32 − 2`, then a feed of two bytes refused and of one accepted; code 5 on a CNT1 at 917,504 entries, then
one byte more); `packed_c3` (KN's `table_first3072000_c3.knt`, 2,000 pushes with `n_prob`, `n_dist`, `n_ent`,
`n_ctx` under W); `pair` (KQ's pair at `C` = 6 counted on the first 3,072,000 bytes and cut to 3,056,704 bytes, the
cell `nobar.txt` reads at 1.4032, 2,000 pushes under K, the match off and on); `merge` (the 3-byte file merged into
an empty live form, saved, taken back out by `n_merge(−1)`; `n_merge` refused with code 3 while the pair is open, then
accepted after `n_close`; a KNT1 with one entry at length 3 whose entry at length 2 is removed, refused with code 7);
`chips` (KQ's pair at `C` = 8 under K with the match on: the chips of part 4 on `Once upon a time there was a little`,
each candidate pushed after `n_mark` and undone by `n_back`, every distribution pinned); `round_trip` (save, load, save); `stream` (the first
100,000 bytes of TinyStories-valid at `C` = 8, ten feeds of 10,000, then the match at reach 1,024 over the next
10,000 pushes).

| piece | file |
|---|---|
| referee | `holon-kernel-ref/src/count.rs`, `tests/kernel_cnt_ref.rs` |
| pins | `holon-kernel-ref/examples/pincnt.rs`, `engine/kernel/pinscnt.json`, `PINSCNT_SHAPE.md`, `pinscnt.sha256` |
| kernel | `engine/kernel/src_cnt/00_memory.wat`, `src_cnt/9g_count5.wat`, `build_cnt.sh`, `kernel_cnt.wasm` |
| gate, planted faults | `engine/kernel/gatecnt.mjs`, `plantscnt.mjs` |
| host | `engine/kernel/reason/host_cnt.mjs`: `count`, `take`, `score` (ORIGIN-1's protocol), `save`, `load`, `open`, `close`, `time` |

### 3.5 The reading and its exactness

The counts, `κ`, `NR`, `NK`, `TOT`, the layout and every file are whole numbers and equal by bytes. The reading is
f64, equal by bits between referee and kernel because the order is written. Against the record: the referee's W
equals `ntable`'s by bits; the kernel's window means equal KN's printed digits (bits come through `cell_ln`, not
Rust's `log2`). The 256 values close to 1 within part 2.3's bound, formed exactly by the gate (T5).

### 3.6 The unit by script

The table counts bytes and predicts a byte, in every script. Bits a character, for every script, is the sum of the
bits of every byte of the held text over the count of its characters, a character being a scalar value as UTF-8
decodes it (U1's rule): `bits a character = bits a byte × B / C` for a text of `B` bytes and `C` characters. A
maximal invalid subpart of a sequence counts as one character, as the WHATWG decoder's replacement does; the page
encodes typed text with `TextEncoder`, so a lone surrogate reaches the kernel as `EF BF BD`; and a piece with invalid
UTF-8 prints its share of invalid bytes beside its bits. Every
result row prints the three numbers. A context of 5 bytes is 5 characters of English, 2.8 of Greek, Russian, Hebrew
or Arabic, 2.0 of Hindi and 1.7 of Chinese (part 7.1). Whether a context should count whole characters is read first
in the referee (U-CHAR); the kernel's layout takes it as a counting rule and a reading rule on the same slots, with
no second layout, only on that line's bar.

## 4. The page

`engine/kernel/count/page/count.html` with `count.mjs`, `kernel_cnt.wasm`, KQ's pair, KN's 5-byte KNT1 and the measure
text `measure.u8` (bytes 3,072,000 to 3,371,999 of TinyStories-valid, 300,000 bytes, sha256 `89434bd2...16f0c0e5`).
Everything runs on the phone.

**What a person sees.** (1) Open: one line, `ready: 4,400,248 bytes, table <a8> <b8>, first page 2,000 bytes in X ms
(bar 100 ms)`, where `<a8>` and `<b8>` are the first eight hex digits of the two files' sha256, which `count.mjs` holds
and checks before `n_open`. `n_digest` is the live form's and is printed only once a piece is counted. (2) Type: three chips under the cursor, the three most probable continuations; each byte shaded by its
bits (light under 1 bit, dark over 4), and `this text: X bits a character`. (3) Count: `count this` puts the box's
text, a paste or a file chosen on the phone into a live table as one piece; each piece is a row of the ledger with its
bytes, the first eight hex digits of its sha256, the entries it added and `take out`. After a count the chips follow
the new counts: type the first letters of a name in the piece and a chip finishes it. (4) Take out: the page prints
the table's digest before the piece, with it, and now, the first and last side by side with `equal` or `DIFFERENT`.
(5) `measure this phone` runs part 6's phone lines and prints each against its bar, and `copy the readings` puts them
on the clipboard as text for the research lead.

**Which table it reads**, call by call. Open: the host writes file A at `$CFILE` offset 0 and file B at offset
3,895,896; `n_open(3895896, 3895896, 504352)`; `n_read(1)`; `n_match(128, mk)` with KC's weights only if CN7's bar is
met, else `n_match(0, 0)`; `n_rreset()`. The page then reads KQ's pair at `C` = 8 within 4,400,248 bytes, by K, in place
(1.3211). The first `count this`: `n_close()`; the host keeps the pair's bytes in JavaScript, fetches KN's 5-byte KNT1
(3,056,704 bytes) and writes it at offset 0; `n_law(5)`; `n_merge(3056704, 1)`; `n_src(0)`; `n_read(1)`; then the
piece: `n_begin(0)`, `n_feed` in parts of at most 1,048,576 bytes, `n_end()`, whose return is the ledger row the page
shows. From then on it reads the live form by K (1.4651 on ORIGIN-1's windows) and the ready line says so: the page's
bits rise from 1.3211 to 1.4651 at the first count, the price of a table that takes pieces out exactly, and the line
PH-MERGE reads the step. Take out: the host writes the row's bytes at `$CIN` and calls `n_take(row)`. With every piece
taken out the digest is the merged base's, and `back to the download` writes the pair again (`n_open` as at open,
`n_src(1)`). Pieces are not carried onto the cut table, because KQ's revision returns `a − 1` for each removed entry
and is not a sum.

**The cold path**, each step stamped with `performance.now()`: compile and instantiate the module; copy the pair into
`$CFILE`; `n_open` (its check and one pass forming `NA` and `NB` over 852,501 entries); `n_push` and `n_prob` over the
first 2,000 bytes of the measure text. The cold time runs from the module's and the table's bytes in memory to the
last of the 2,000 bytes, as KW's row times its cold start. The network's and the inflate's times are printed beside it
as prints that decide nothing (part 6).

**The chips**: the three most probable next bytes (a tie by the lower byte), each extended by its most probable next
byte until a space, a newline or 16 bytes, a chip that ends inside a character cut back to the character's start: at
most 48 distributions a keystroke. The host calls `n_mark()` at the cursor, pushes a chip's bytes one at a time with
`n_dist` after each, and `n_back()` before the next chip: at most 48 pushes and 48 distributions a keystroke, with no
replay of the history.

**Nothing sent.** A Content-Security-Policy in the page's own `<meta>` (`default-src 'none'; script-src 'self'
'wasm-unsafe-eval'; connect-src 'self'; style-src 'self' 'unsafe-inline'`); `count.mjs` fetches only its five files
by fixed names. One line under the ledger, always shown: `This table holds every run of 6 bytes in the pieces you
counted. Take a piece out and it holds none of it. Nothing leaves this phone.` A table counted on a person's text holds
that text up to its context, and a passage whose runs are each unique can be walked back out of it whole (Carlini and
co-authors 2019 for networks; for counts it is exact). Take-out is the remedy, shown by the digest. The live table
lives in memory; `save my table` writes its CNT1 to a file the person keeps, and `open a table` loads one.

**Where parts 2 and 3 plug in.** The page reads a predictor through one call: the 256 log-probabilities at the place.
Part 2 adds its read-out to `log DIST` in a second module loaded after the first page; part 3 runs in a worker and is
handed the window at the places its line names (part 2.2, KM). Two empty slots, named in the predictor call, and no
module behind them.

**How it reaches the phone** is the research lead's (part 10): a page on the website is publishing.

## 5. When it is done

| test | green when |
|---|---|
| T0 files | every input equals its digest: TinyStories-valid, ORIGIN-1's windows, KN's `_c3.knt` and `_c5.knt`, KQ's pair at `C` = 8 (`kq_c8_first.knt` `11fffb6f...14c36cc9`, `kq_c8_plain.knt` `e1a721f8...ec22d30d`, `/home/user/runs/kq/pack.txt`) and its pair at `C` = 6 on the first 3,072,000 bytes (3,056,704 bytes, task 1's digests), the measure text `89434bd2...16f0c0e5`, KC's weights, the Node binary named |
| T1 bits | the kernel equals the referee, every pinned field, after every call of every script |
| T2 the referee against the record's code | counts at `C` = 0 to 8 on the first 3,072,000 bytes and on the whole file equal `ntable::count`'s entry for entry; its KNT1 files equal KN's two byte for byte; at all 51,200 places of the 400 windows, at depths 0 to 8, W equals `ntable::NTable::prob`, K equals `nescape`'s reading K, K on KQ's two pairs equals `nprune::dist_with`, and the match over W at 5 bytes equals `nmatch::kc_dist` with KC's weights, each by bits; `DIST[x]` equals `n_prob(x)` by bits at every place and byte |
| T3 the ledger in whole numbers | after the kernel counts the first 3,072,000 bytes at `C` = 5, the gate in its own BigInt arithmetic: from the text alone `TOT[l] = 3,072,000 − l`; from memory every `n(s) = Σ n(s, x)`, each length's counts sum to `TOT[l]`, for every `(s, x)` at `l < 5` `n(s, x) − Σ_y n(y s, x)` is 1 when the text begins with `s x` and 0 otherwise, every `κ` is the count of records that name it, `NR` and `NK` are the counts of counts; and the slots are the canonical layout the gate forms itself with its own hash |
| T4 take-out | count A, count B, take B leaves `$CTAB`'s 16,842,752 bytes, the words `C`, `m`, `law`, `seg`, `j`, `j0`, `ring`, `sh`, `TOT`, `NR` and `NK`, `n_digest()` and CNT1's records equal to counting A alone, in both orders, on windows of seed 9 and on pieces of TinyStories-valid; the ledger differs from A alone only by B's row, present with `live = 0`. The reading words (`hring`, `hseen`, `mseen`, the mark) and the file words are outside the comparison. Every take-out of script `edges` that does not name a live row with its own bytes is refused with code 6 and changes no byte |
| T5 the reading closes | at every place of the 400 windows, `|Σ_v DIST[v] − 1|` is at most 282, 336, 285 and 339 times `2^-53` under W, K, W with the match and K with the match, the sum formed exactly by the gate in BigInt from the 256 values' bits |
| T6 refusals | each code 1 to 8 is returned on a call the gate makes and changes no byte of the words but `why` and `refusals`, of `$CTAB` or of `DIST` |
| T7 two forms, one reading | on the 5-byte table counted by the kernel and on KN's `_c5.knt` opened in place, every read agrees by bits at all 51,200 places under W; `n_merge` of KN's file gives the CNT1 counting the text gives |
| T8 save and load | `n_save` equals the referee's CNT1; `n_load` of it into an empty table (after `n_law`) gives `$CTAB`, the ledger and the words `C`, `m`, `TOT`, `NR`, `NK`, `nseg` of the table saved, and `n_save` again gives the same file; a CNT1 with a record one slot late, a count of zero, a `κ` off by one, `TOT[2]` off by one, a row with `live` = 2, or records out of order is refused with code 7, and after the `κ` case the table is empty, as it was |
| T9 the printed record | the kernel's window means print KN's 4.4619, 3.3107, 2.4482, 1.8838, 1.6231, 1.5121 at depths 0 to 5 under W and the nine decimals 1.512135718 at 5; 1.4651 under K at 5 on the live form; 1.4032 on KQ's 3,056,704-byte pair; 1.3211 on the 4,400,248-byte pair; 1.501841 with the match over W at 5 |
| T10 nothing moved | the seven fragments, `kernel_rsn.wasm`, `kernel_s5t.wasm` and every earlier pin file are the committed bytes; `gatersn.mjs --no-cost` and `gate5t.mjs --no-cost` on `kernel_cnt.wasm` are green but their page count (1,172 for 578 and 571), read again with the module's own count |
| T11 the page | headless in Node through the page's own `count.mjs` (`count_smoke.mjs`): the five files equal the digests the script holds; open prints the two files' digests and scores ORIGIN-1's windows at 1.3211; three pieces counted, the middle one taken out, the digest equals the other two counted alone, all taken out, the merged base's digest; the ledger's sums close after each of 30 counts and take-outs; a CNT1 written by the referee at 917,500 entries opened through `open a table`, then a piece refused with code 5, leaves the digest and the ledger as they were; the chips on `Once upon a time there was a little` are the referee's; the page's text holds five `fetch` calls to the five names and no `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource` or `<form>`; the cold path's stamps come in their order |

**Planted faults**, at least one for each test, each listed with the test written to catch it; a fault is caught when
any test is red (`BUILD_MODE.md` rule 4), so the tag is where to look and not a list the gate is graded on. T0: one
byte of `windows.u8` flipped; one byte of `kq_c8_first.knt` flipped. T1: the home's first constant with one bit
changed; an add that shifts the run one record short; a delete that zeroes its slot and moves nothing; a delete that
moves a record back past its home; `n_back` that leaves `mseen` at its pushed value. T2: the referee's W escape taking
`u + 1` for `u` (an edit of `count.rs`, red against `ntable`). T3: an insert that leaves `κ` of the shorter record; an
event at length `l` keyed by `l + 1` bytes; `j > j0` for `j ≥ j0`. T4: a take-out applied ascending; `n_take` that
compares the length and not the hash; `n_end` that leaves `ring`. T5: W as `(u · p) / d + nx / d`; `1/256` as
`1/255`; `γ` summed right to left. T6: a refused feed that skips the roll-back; code 4 checked against `2^32`; `n_merge`
accepted while a file is open. T7: KNT1's count width read as 2 when it is 4; the binary search with `hi = mid − 1`;
`n_merge` applying a count of `a` as `a − 1`. T8: a load that accepts a record one slot late; a failed `κ` check that
leaves the slots it wrote. T9: `D3`'s 4.0 as 3.0; the out-of-range check with `D1 < 1` for `D1 ≤ 1`; the pair read
with file A for the top at `h ≤ 3`; the match keeping the earliest run on a tie; `λ` as `k / 19`; the entropy summed
from 255 down; `LN2`'s last bit changed. T10: one byte of `src_rsn/9f_reason5.wat` changed; one value of
`pinsrsn.json` changed. T11: the page's ledger adding `len` for `len − l`; a fifth `fetch` to a sixth name; the page
breaking a chip's tie by the higher byte; the ready line printing `n_digest` for the files' digests.

## 6. The numbers nobody has read

Each is read once, after T0 to T11 are green. **The protocol.** On this machine a cost is the median of five
processes, each a process of its own, with nothing else of the session's running (`BUILD_MODE.md` rule 7; `CLAUDE.md`,
"How a build runs", step 3), against its bar. Within each process the reading is KS's (`REASON.md` part 6.3: 100,000
bytes run and thrown away, then seven readings of 300,000 bytes of the scoring text on one core, the kernel's share
and the host's apart), Node v22.24.0, the load printed with every process. The native rates the bars are scaled from
were read by another procedure, beside three training runs at loads 4 to 12 (`/home/user/runs/kn/speed.txt`,
`score.txt`; `/home/user/runs/kc/stream.txt`): they are ceilings from that procedure, and the bars take a fraction of
them. On the research lead's phone by the page, which prints the user agent and whether the phone was on a charger,
and beside each line the same reading in Node here. CN5 is read first, because CN2's live-form rate rests on it.

| line | what is read | the bar, written now | if the bar is missed |
|---|---|---|---|
| CN5 the longest run | the longest unbroken run of occupied slots, the mean probe length of a find (slots passed, over every event of the count) and the last slot used, after KN's 5-byte table and after the whole file at `C` = 5 (743,317 records in `2^20` slots, load 0.709). A probe step costs one slot's 16-byte load and, for the record passed, its home formed again: SplitMix64's finish, two multiplies, three shifts and three exclusive ors on 64 bits | longest run under 1,024 slots, a quarter of the 4,096-slot spill, at both | the home hashes the byte as well, and a context's bytes are found by a probe each |
| CN1 counting | bytes a second of `n_feed` counting TinyStories-valid from byte 100,000 at `C` = 5 into one live form, feeds of 300,000 bytes; beside it the same bytes taken out by `n_take` | at or over 1,920,000: a third of the native count's 34,560,000 events a second (3,072,000 bytes at nine lengths in 0.8 s, `score.txt`), at six events a byte. The native count sorts a whole text's keys in one batch (`ntable::count`), another algorithm than one hashed insert an event | a second count path that sorts a feed's keys and merges them into the live form, pinned against the first through the canonical layout both reach |
| CN2 one byte | bytes a second of `n_push` and `n_bits` under W at depth 5, on the live form and on KN's `_c5.knt` in place | at or over 613,555 on each: a third of the native 1,840,666 | the packed keys searched through an index on their first two bytes, a layout with its own pins, held to T7 |
| CN3 the distribution | bytes a second of `n_push` and `n_dist`: under W at depth 5 on each form; under K on KQ's 4,400,248-byte pair at depth 8 | W at or over 200,000 (the larger of a third of the native 599,687 and ten times the phone's 20,000); K on the pair at or over 100,000 (five times the phone's 20,000, KW's margin) | `DIST` formed over the bytes seen along the chain with one shared value for the bytes seen at no length, a reading with its own pins held to T5's bound |
| CN3e the entropy | bytes a second of `n_ent` alone, on `DIST` as `n_dist` leaves it at each byte of the same stream. Its ceiling from its operations: 256 calls of `cell_ln`, each with 13 f64 divisions (`src_cell/00_cell.wat`, section 3), 3,328 divisions a byte, near 125,000 bytes a second on one core here at five cycles a division | at or over 40,000, twice the phone's 20,000. No call of part 3 is placed by the entropy (KM's gate missed), so the page asks `n_ent` only where a later part asks it | `$n_ln` with the reciprocals `1/(2j + 1)` held as f64 constants and multiplied, the same bits in the referee, its own pins; and `n_ent` formed only at the places a later part names |
| CN4 cold here | milliseconds from the module's bytes and the pair's bytes in memory to the last of the first 2,000 bytes' probabilities: instantiate, copy, `n_open`, 2,000 pushes | at or under 25, a quarter of the phone's 100 | `n_open`'s check cut to the directory and each length's first and last key, the full check kept in `n_merge`; the counts of counts shipped as a third small file |
| CN6 the price of f64 | in the referee alone, bits a character of an integer reading (256 frequencies summing to `2^16`, each at least 1, the rest by largest remainder, ties to the lower byte) against the f64 reading, 400 windows, depth 5, W | under 0.0074, the standard error of KN's paired difference | the f64 reading stays the kernel's, and an integer reading for a coder is formed at `2^24` with its own bar |
| CN7 the match on the cut table | bits a character of K on KQ's 4,400,248-byte pair with the match at KC's weights as they stand, reach 128, against the pair alone, on ORIGIN-1's windows | under the pair alone by more than three times the standard error of the paired difference a window | the page reads the pair with the match off, and weights for the pair are set on held-out windows of a table counted without their bytes |
| CN8 a piece's entries in each script | in the kernel here, the entries a byte that 1,000,000 bytes of each of U1's seven training blocks add when counted as one piece onto KN's 5-byte base at `C` = 5 (381,747 entries, 535,757 under the 917,504 ceiling) | under 0.53 entries a byte in each script, so a 1,000,000-byte piece fits the headroom | the page prints a piece's limit before the count, the headroom over its script's entries a byte as read here, and code 5 refuses past it as it stands; the `2^21`-slot module of question 6 is read for that script |
| PH-P predicting on the phone | bytes a second of `n_push`, `n_dist` and `n_bits`, the page's reading, KS's procedure on the measure text | median over 20,000 | the 4-byte table: KN's 4-byte KNT1 (894,520 bytes) merged into the live form and read there, W at 1.6231 or K at 1.6033 (K's 44,162 continuation entries formed in memory; shipped as a file they are 189,848 bytes more, 1,084,368 in all); then KQ's pair cut to the phone's cache, its bits read on ORIGIN-1's windows before it ships |
| PH-0 cold on the phone | the cold path's stamps and their sum, three loads in new tabs, files fetched with `cache: 'no-store'` | the first 2,000 bytes inside 100 ms at the median of three | the 3-byte table (239,576 bytes) serves the first page while the pair loads; if instantiation is the step over, a module on pages of its own |
| PH-MERGE the first count on the phone | milliseconds of the first `count this`'s change of table: `n_close`, writing KN's 3,056,704-byte KNT1 into `$CFILE`, `n_law(5)`, `n_merge` (381,747 steps), the median of three; the fetch's time beside it; the same in Node here | inside 500 ms at the median of three | the base is fetched and merged in a worker's module at open, while the page reads the pair, so the first count finds it done |
| PH-C counting on the phone | bytes a second of counting the measure text as one piece onto the merged base, then taking it out, seven times, the digest checked equal after each | median over 200,000: a page of 2,000 bytes in 10 ms, a file of 1,000,000 bytes in 5 s | counting moves to a worker with its own module, the page reads the old table until the count lands, and a piece's limit is what counts in 5 s |
| PH-M memory on the phone | the module's 76,808,192 bytes instantiate | the page opens on the phone with the fixed memory | a module on pages of its own, without the water cube's fragments and their pages (594 pages, 38,928,384 bytes: part 10, question 1) |
| PH-K a keystroke | one keystroke's work, the chips' at most 48 pushes and 48 distributions between `n_mark` and `n_back` and the line's shading, over 200 scripted keystrokes | the 95th percentile under 16 ms | two chips in place of three, the shading drawn in the next frame |

**Prints that decide nothing.** Printed beside the lines, with no bar, and nothing is built on them: KS's in-process
readings beside the five-process medians; the network's and the inflate's times on the phone; the entries a byte of
the pieces a person counts on the phone; U-CUT, L-COPY and L-PAGE of part 7.

No line here stands on the pursuit's table today. A value that moves the frontier is reported at once (`REASON.md`
part 6.3, "The pursuit"). The script lines are in part 7.

## 7. The text

### 7.1 What is read first, on text that is here

U1's Bible in seven scripts, John held out in all seven (`/home/user/data/u1/`: train 13,809,438 bytes, sha256
`016f9d39...`; held 945,433 bytes, sha256 `d567aad4...`; blocks `fac8dc8b...`). Sizes and counts measured for this
brief, no bits read (`/home/user/runs/count/measure.txt`; the shapes in `/home/user/runs/count/shapes.tsv`, KNT1's
layout formula from `ntable::layout`):

| script | bytes a character, train / held | held characters unseen in training | distinct characters in training | bytes held at 5 bytes of context |
|---|---|---|---|---:|
| English | 1.0000 / 1.0000 | 0 of 97,800 | 62 | 1,905,768 |
| Greek | 1.8077 / 1.8010 | 1 of 98,864 | 56 | 369,832 |
| Russian | 1.7937 / 1.7778 | 0 of 80,305 | 83 | 780,656 |
| Hebrew | 1.7991 / 1.7932 | 0 of 58,848 | 30 | 312,568 |
| Arabic | 1.7996 / 1.7860 | 0 of 61,879 | 42 | 643,736 |
| Hindi | 2.5326 / 2.5121 | 3 of 92,175 | 74 | 228,064 |
| Chinese | 2.9406 / 2.9350 | 10 of 26,988 | 3,163 | 9,733,416 |
| all seven | | | | 14,004,224 |

What the counts say. From 4 bytes of context on, the contexts and entries of the table for all seven are exactly the
sums of the seven tables' (461,776 contexts and 913,924 entries at 5 bytes): the scripts share entries only at 0 to 3
bytes. In bytes the table for all holds 14,004,224 against 13,974,040 for the seven, 30,184 more
(`/home/user/runs/count/shapes.tsv`). One table for all costs 0.2 % in bytes held; what it costs in bits is
U-ONE's read. Chinese holds 70 % of the seven's bytes at 5 bytes of
context, so a script of thousands of characters is where a phone's budget binds. The 2,000 characters a tenth of a
second of the goal are 20,000 bytes a second in English, 50,242 in Hindi and 58,700 in Chinese.

| line | what is read, on John | the bar, written now | if the bar is missed |
|---|---|---|---|
| U-CHAR | for the six scripts of several bytes a character: contexts counted in whole characters against contexts in bytes, each read by K and cut to the bytes the 5-byte table holds on that script | the character contexts under the byte contexts by more than three standard errors of the paired difference a window on at least five of the six | the kernel counts byte contexts only, and the character rule stays in the referee |
| U-ONE | each script: the table for all seven against the script's own, the same `C` | on at least six of the seven, the table for all is under the script's own or level with it: level is a paired difference a window within three standard errors either way | the page loads each script's own table for text in that script, and the table for all only for text that mixes scripts, with its bits printed |
| U-ARM | each script: the table counted on the windows U1's UTF-8 arm draws at seed 1, at most the arm's bytes held, against that arm | under the arm on at least five of the seven, by three standard errors | the arm carries in these scripts what a table of its bytes does not, and KM is read on U1's text before the hand-over is drawn |
| U-CUT | each script: KQ's cut at `C` = 6, 8 and 12 within 0.5, 1.5 and 4.4 MB | a print that decides nothing (part 6): the curve a language's budget is read from, and question 11 is the lead's | |

### 7.2 The 29-language text

The website (`CIRISAI/ciris-website`), the agent (`CIRISAI/CIRISAgent`) and the client (`CIRISAI/CIRISClient`). Not on
this machine and not fetched by this work.

**Needed from the research lead.** (1) The word to read the three, with a commit for each. (2) The files that hold the
strings and their formats, so the extractor reads each format by its own rule and refuses a file it does not know.
(3) The 29 languages by BCP 47 tag, with the script where the tag leaves it open. (4) Whether one string carries one
key across the three repositories. (5) For each language, whether its strings were written by a person, translated
by a person or translated by a model: a table counted on a model's translation learns the translator, every read is
printed by that field, and a language made by a model is never a bar's only witness. (6) The long pages marked apart
from the interface strings; they are read as two texts.

**The split.** Strings are taken as the files give them, placeholders kept, no normalisation. Keys are joined into
classes by union-find: two keys join when they are one key in two repositories, or when their texts are equal in any
language. A class is held when the first 8 bytes of SHA-256("count held" ‖ its least key), as a little-endian u64, are
under `2^64 / 10`, and a held class is held in every language and repository. The file of held keys is written, with
its digest, before any count. A counted table holds its text verbatim, so a held string with a twin in training reads
as a copy and not as language; joining by text closes that.

**How much text.** At the phone's download the table gains from more text than TinyStories-valid's 19,447,282 bytes (KV, part 2.2): a language's table wants text at the size KV's curve names. The extractor prints each language's bytes of strings and of long pages first; where they are under that size, a general text the lead names (question 12) is counted beside them, and L-TRANSFER and L-JOINT read what each adds.

**What each read means.** Every read on this text first prints **L-COPY**, the share of held characters that end a
run of at least `C + 1` bytes found verbatim in the same language's training classes: the regime of every other read.

| line | what is read | the bar, written now | if the bar is missed |
|---|---|---|---|
| L-COPY | each language: the copy share | a print that decides nothing (part 6), printed before any bits as the regime of every read after it | |
| L-PAGE | each language: the table on the training classes, read on the held classes, interface strings and long pages apart, whole and outside copies | a print that decides nothing (part 6): what the page pays on its own strings | |
| L-TRANSFER | each of the 29 that is one of U1's seven: the table on U1's block and the language's training classes against U1's block alone, read on John | the joint table under the Bible's alone by more than three standard errors of the paired difference a window, on at least half of the languages read | the interface text teaches the page's own strings and not the language: it ships as a domain table beside a general one, and the general text for the 29 languages is the lead's to name |
| L-JOINT | the same pair, read on the held classes | in every language read, the joint table under the interface table alone or level with it: level is a paired difference a window within three standard errors either way | a general text costs the page's strings bits: the page reads the domain table on interface text and the general one elsewhere |

## 8. The tasks, in the order they are built

1. The record's code in one tree: lane/kn at `537c4886`, lane/ke at `bba39c4a`, lane/kq at `27d87587` and lane/kc at
   `5daea8a8` merged into the build's branch (`ntable`, `nescape`, `nprune`, `nmatch` are on none of this branch's
   files today); every example built; the 25-step digests of arms (a) and (b) at seed 1 unmoved (`6f4d4ebb...`,
   `879f53db...`).
2. KQ's pair at `C` = 6 on the first 3,072,000 bytes written to disk by `nprune` (3,056,704 bytes), by digest, read back
   to 1.4032; the pair at `C` = 8 on disk checked against `/home/user/runs/kq/pack.txt` (`11fffb6f...`, `e1a721f8...`)
   and read back to 1.3211056221.
3. The referee, `count.rs`, with its CNT1 and KNT1 readers and writers; `tests/kernel_cnt_ref.rs` green: T2.
4. The pins: `pincnt.rs`, the eleven scripts, `pinscnt.json`, `PINSCNT_SHAPE.md`, `pinscnt.sha256`; every earlier pin file
   written again byte-unchanged.
5. The memory fragment and the count fragment by hand, `build_cnt.sh`; the build prints the module's bytes, imports 0
   and its digest.
6. The gate, `gatecnt.mjs`: T0 to T10 green on two runs, every line equal but the cost's.
7. The planted faults, `plantscnt.mjs`: every fault caught; a fault nothing catches is a missing test, added.
8. The host, `host_cnt.mjs`; CN1 to CN8 read once, CN5 first, each the median of five processes on a quiet machine
   against its bar.
9. The page, `count.html`, `count.mjs`, the measure text `measure.u8` written from bytes 3,072,000 to 3,371,999 of
   TinyStories-valid and checked against its sha256 `89434bd2...16f0c0e5` (printed in
   `/home/user/runs/count/measure.txt`, which holds the drafter's notes and not the text), `count_smoke.mjs`: T11
   green, its plants caught.
10. The ship, in one batch: `engine/kernel/CNT_RESULTS.md`, the register's statement `kernel.count`, `CAMPAIGNS.md`,
   the CI block in `engine/ci-gates.sh` with the page's smoke, `PRIOR_ART.md`'s rows for part 9; a pull request to main
   on the research lead's word.
11. The page in front of the research lead; the phone's lines read on the lead's phone and recorded with the phone
    named.
12. The scripts in the referee: U1's windows on John by U1's layout, the character rule, U-CHAR, U-ONE, U-CUT; U-ARM
    when U1's arm at seed 1 stands.
13. On the research lead's word: the three repositories at named commits, the extractor a format at a time, the split
    and its file of held keys, each with a planted fault (a class joined by key alone; a held class drawn by another
    stream key; a copy run of `C` bytes for `C + 1`); L-COPY, then L-PAGE, L-TRANSFER, L-JOINT.

## 9. Credits

None of these is in `PRIOR_ART.md` at this branch's head; task 10 adds a row for each.

| work | what this tier takes or meets |
|---|---|
| Cleary and Witten 1984, prediction by partial matching | the table read with back-off from the longest context |
| Witten and Bell 1991, the zero-frequency problem | the escape `u(s) / (n(s) + u(s))`; W is its blended form as Chen and Goodman 1999 state it |
| Moffat 1990 (PPMC); Howard 1993 (PPMD); Cleary and Teahan 1997 (unbounded contexts) | KE's readings C and D on the same counts; a context of any length is Cleary and Teahan's question |
| Jelinek and Mercer 1980 | interpolation of lengths, weights set on held-out text by bins, as KC's and KM's weights are |
| Kneser and Ney 1995; Chen and Goodman 1999 | reading K |
| Siivola, Hirsimäki and Virpioja 2007; Chelba, Brants, Neveitt and Xu 2010 | the cut made for K (revised Kneser pruning) and the harm a cut made for another reading does to K: KQ |
| Stolcke 1998 | a cut by what each entry costs in bits, read after KQ by its pursuit |
| Willems, Shtarkov and Tjalkens 1995 | context-tree weighting, the other exact reading of counts over every length |
| Mahoney, PAQ and context mixing | counts mixed by learned weights, part 2's form; PAQ's hash tables lose counts on a collision, this table keeps whole keys |
| Kuhn and De Mori 1990, the cache language model; Bloom 1996, LZP; Mahoney, PAQ's match model | predicting the next symbol from the reader's own recent text, and the byte that followed the longest earlier match: KC's match, a convergent finding |
| Witten, Neal and Cleary 1987 | arithmetic coding, the use of CN6's integer reading |
| Amble and Knuth 1974; Celis, Larson and Munro 1985; Blelloch and Golovin 2007 | the ordered hash table with one layout for one set of keys: the take-out's restore and the roll-back, a convergent finding |
| Knuth, *The Art of Computer Programming* vol. 3, 1973 | deletion in linear probing by moving later records back |
| Cao and Yang 2015 | learning in the form of sums so that forgetting is a subtraction: the take-out, a convergent finding |
| Carlini and co-authors 2019 | a model holds its training text: the page's privacy line |
| Ouyang and co-authors 2017; Chen and co-authors 2019 | count-based models on phones' keyboards, here on bytes in WebAssembly |
| Mikolov and co-authors 2011 | a recurrent net beside a maximum-entropy n-gram model: part 2 on part 1, a convergent finding |
| Xue and co-authors 2022 (ByT5); Clark and co-authors 2022 (CANINE) | one byte model for every language; the character as the unit of context (U-CHAR) |
| Yu and co-authors 2023 (MegaByte) | a large model over patches with a small local model under it: parts 3 and 1 |
| Wang and co-authors 2024 (MambaByte) | a fixed state on bytes, the same cost at every byte: part 2, a convergent finding |
| Pagnoni and co-authors 2024 (Byte Latent Transformer) | patches cut at a small byte model's entropy, the gate KM read; hashed byte n-grams, the table's contexts as features |

## 10. For the research lead

Nothing is built until the research lead says so. The lead's alone: the word to build, a push or a pull request,
publishing the page, and reading the three repositories of the 29-language text.

Each question below is the lead's. The choice taken in this draft comes first.

1. **Which module the tier forks.** `kernel_rsn.wasm`, so part 2 reads `DIST` from the same memory; or the latest
   certified module, `kernel_s5f.wasm` (1,179 pages), joined later by digest as `CLAUDE.md` words the rule; or a module
   with no water cube's fragments: 594 pages, 38,928,384 bytes, against 1,172 and 76,808,192, since 37,879,808 bytes
   of rsn's are the water cube's and part 1 touches none of them.
2. **What the page reads.** KQ's pair by K (1.3211 in 4,400,248 bytes, on its builder's read); or KN's 5-byte table
   by K alone, one download for reading and counting (1.4651 in 3,056,704 bytes plus K's continuation counts kept
   live).
3. **Pieces on the cut table.** The page reads the live 5-byte table once a piece is counted; or KQ's revision applied
   to the piece's counts, a run of its own with its bar, so the page keeps the cut table's bits while it counts.
4. **The reading's arithmetic.** f64 in a stated order; or integer frequencies summing to `2^16`, closing the ledger to
   the unit and feeding a coder, at CN6's price.
5. **The live table.** An ordered hash table; or sorted levels merged as they grow, also one layout for one set of
   counts: on each count the piece's events are sorted (`ntable::count`'s method) and merged with the base's levels
   into a new KNT1 in the other half of a double buffer, `κ` formed in the same pass, a refusal being not to swap. The
   live form is then a KNT1 read by the download's code (T7 by construction), and CNT1, the spill, CN5 and the
   canonical layout go; it costs one pass over the table a count (381,747 entries on the 5-byte base) and two buffers
   of 3 to 6.5 MB at `C` = 5 in place of 16,842,752 bytes. Under W a piece's table can be read beside the base with no
   merge; K needs the merge, because continuation counts do not add.
6. **Its size.** `2^20` slots for the phone; or `2^21` and `2^22` for a desktop module, holding the whole file at 6 or
   7 bytes of context.
7. **When typed text is counted.** A piece at `count this`, with contexts that never cross pieces; or every keystroke,
   as an adaptive coder and a keyboard count, the ledger kept by sentence.
8. **Where the live table is kept.** Memory and a file the person saves; or the browser's storage across visits.
9. **The phone's bar in a script of several bytes a character.** In bytes, as KS's bar is written; or in characters
   (2,000 characters a tenth of a second is 58,700 bytes a second in Chinese).
10. **One table a language or one for all.** One a language as the download, the table for all for mixed text; or the
    table for all as the only download.
11. **A language's budget.** 4.4 MB, arm (a)'s download, read; 0.5 or 1.5 MB read beside it by U-CUT.
12. **The 29-language text.** The six items of part 7.2, and whether strings translated by a model are read at all.
13. **How the page reaches the phone.** A static server on the lead's own network; or the website, which is
    publishing.
