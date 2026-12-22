# KEY-BEAT-1 mend 1 (draft 2): design "feasible" (D12, cost, memory, disk, order, files)

Designer: feasible. Read: DECISIONS.md in full; draft 1 `conformance/omega/KEY_BEAT1_STAKE.md` (598 lines) in full;
REVIEW_FEASIBLE_D1, REVIEW_HOLES_D1, REVIEW_BARS_D1, REVIEW_RELATIONAL_D1, SESSION_NOTE_D1 in full; every file each
of my holes cites (listed per block). Nothing in the worktree was edited. No model weight was loaded, no state computed,
nothing of the campaign timed. Scripts: `feasible/cost_model.py` (the count), `feasible/variants.py`, `feasible/planB.py`
(the chosen plan, totals and the polar ceiling). All three are arithmetic on loop sizes; no random draw, so no seed.

Abbreviations below: `D = 192`, `D^2 = 36,864`, `D^3 = 7,077,888`; "ma" is one f64 multiply-add.

---

## 1. The cost model (FE H5, HO H19; D12(h))

### Checked

- FE H5's figure for draft 1 (about 5.6e14 ma) re-derived in outline from the same loop sizes; the bulk was RETURN's
  unstrided pooled pairs, 3.23e7 pairs a write (`sum_(k=1..33) 4,096 x (256 - k)`; with D12(n)'s `t = 1..255 - k` it
  is `4,096 x sum_k (255 - k) = 4,096 x 7,854 = 32,169,984`), times 13 writes, twice (full and group fits), with twins.
- Dense forward per byte: per block `110,592 (qkv) + 36,864 (proj) + 384 x 128.5 (attention, mean context) +
  147,456 (fc) + 147,456 (fproj) = 491,712`; six blocks and a readout of 49,152: `2,999,424` (matches FE H5).
  Traced forward (S32, V6Q32Z; `$gw_code` is 4 trace terms of `q = 32` adds each, `g0_goldworm.wat`): 1,672,320.

### The model (`cost_model.py`), per part, plan as staked below, `P = 1.0e8`, phases `PHI = 5.0e7`

| part | count (ma) | how |
|---|---|---|
| V6D floor (4 carriers x 5 rungs) | 3.298e13 | 243,840 polar factors + det + orthogonality + phases on BEAT and SYN-MOVED; cross terms through `Z_s` (below) |
| DS floor (4 carriers x 3 rungs {16, 1, 1/16}) | 1.998e13 | 146,304 polar factors, same |
| G15 (blind author's program on this machine) | 5.930e12 | V6D writes 1, 6, 12 + G12's eleven sets |
| G12 (eleven sets + two return carriers) | 4.703e12 | one write each, N = 4,096 |
| G13 (14 stationary + 3 DEPTH cases + POSITION) | 3.459e12 | stride positions only |
| RETURN, each of four sets | 2.554e12 | stride 8, 17 fits from group sums, 6,732 polar factors |
| SCHEDULE, each of four sets | 2.389e12 | 12,192 position keys, accumulate + polar + phases |
| G17 (G15's scope on a rotated copy) | 2.181e12 | |
| CHAIN, V6D and DS | 1.902e12 each | 11,520 lag-15 keys, chains by two stacks |
| CHAIN, S32 and V6Q32Z (writes 1, 6, 12) | 4.755e11 each | |
| G8 | 2.468e11 | 8,000 QR draws |
| twins, V6D and DS (stride 8) | 2.206e11 each | 1,536 twin keys a set |
| ORDER + DEPTH, each set | 1.857e11 | |
| run 0 POSITION, PERM, G9, G10 | 2.07e11 together | |
| **total** | **9.536e13** | under 1.0e14 |

Polar factors in the plan: 570,198 (total at `P = 1e8` minus total at `P = 0`, over `1e8`). Everything but the polar
factors: 3.834e13. The plan meets 1.0e14 for any `P <= 1.081e8` (bisection in `planB.py`). Forward passes, counted
apart (f32 on the kernel, R64 in f64): 3.487e13 (V6D 3.145e12, DS 3.145e12, S32 1.754e12, V6Q32Z 1.754e12, G6 6.212e12
kernel + 6.212e12 R64 + 1.242e13 plants, G4 6.66e10, G7 1.474e11, G3 6.7e9).

### Stake text: section 10, "Work, counted" (replaces draft 1's last paragraph of "Work, counted", lines 441-445)

> Work, counted in f64 multiply-adds; forward passes apart. The reads of the four sets, the floor and the gates come to
> 9.54e13 at a polar-factor cost `P = 1.0e8` a key (the numerics route's count, section 7), under the ceiling 1.0e14;
> the plan stays under it for `P <= 1.08e8`. The choices that hold it there, each a rule of this stake:
> (1) the full fit of every pooled key is the sum of its sixteen group fits' sums, centring corrected, never a second
> pass over the pairs; (2) RETURN's and DEPTH's pooled keys take positions at stride 8, `t = 1, 9, ..., 249` with
> `t <= 255 - k` (32 positions, 4,096 pairs each), SCHEDULE's and CHAIN's position keys all positions; (3) twins only
> where this stake prints them: SCHEDULE's position keys at positions `t = 1, 9, ..., 249` (1,536 twin keys a set,
> V6D and DS only); no twin for RETURN, ORDER, DEPTH or G12; (4) the floor's cross terms are `U_t Z_s`, with
> `Z_s = sum_j v_(0,j) x_(s,j)^T` accumulated once a position, quarter and write for all four carriers (one `v_0` seed),
> and its `v` term `U_(t+1) Sigma_00 U_t^T` once a quarter; (5) DS's floor takes rungs `a = 16, 1, 1/16`, V6D's all
> five; (6) S32 and V6Q32Z take the reduced program: SCHEDULE and PERM at writes 1 to 12, CHAIN at writes 1, 6 and 12,
> RETURN, ORDER and DEPTH, no floor and no twin; (7) a chain of 15 keys is composed by two stacks, three products a
> chain on average, in a fixed order printed with the code. Forward passes: 2,999,424 multiply-adds a byte on the dense
> step, 1,672,320 on the traced one; 3.49e13 over the campaign. Each part prints its own count of keys, pairs and polar
> factors beside this section's; a count that differs stops the run before its read (M-CHEAPER-THAN-ITS-PRICE).

### Mend row

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | section 10 states no total; the count leaves out 80% of the reads (FE H5) | recounted every loop in `cost_model.py`; draft 1 about 5.6e14 | fixed in section 10: total 9.54e13 at `P = 1e8` by seven staked choices; each part prints its counts; a mismatch stops |

---

## 2. Memory plan (HO H19; D12)

### Checked

Machine: 16,868,483,072 bytes, 4 threads (`free -b`, `nproc`). Draft 1 line 447-449: three passes 1.80/0.50/0.85 GB, four
workers 10.5 GB, one state file a worker. HO H19 is right that lag-key twins and the depth key's second file were left
out (1,122 keys x 3 x 294,912 = 0.99 GB; 4 x (1.80 + 1.61) = 13.6 GB). Under D1 and the plan above both change: RETURN
has no twins, and no state file is held whole.

### The plan (bytes; one 192 x 192 f64 matrix is 294,912)

A worker reads one write's state file window by window in `j` order, adding into its accumulators; no state file is
resident. A depth key `D_w` reads writes `w` and `w + 1` window by window from two open files, holding two windows
(2 x 196,608 bytes). Per worker, at one write:

| held | count | bytes |
|---|---|---|
| SCHEDULE sums `M` | 1,016 | 299,630,592 |
| floor `Z_s` | 1,020 | 300,810,240 |
| CHAIN lag-15 sums | 960 | 283,115,520 |
| RETURN pooled sums by group | 33 x 16 = 528 | 155,713,536 |
| `Sigma_a` by bucket and group | 528 | 155,713,536 |
| twin sums | 128 | 37,748,736 |
| position keys `R` | 1,016 | 299,630,592 |
| one floor rung's keys | 1,016 | 299,630,592 |
| total | | 1,831,993,344 |

Four workers: 7.33e9 bytes, with Node's own about 0.2e9 each 8.1e9, under 12e9 and under the 16.9e9 the machine holds.

### Stake text: section 10, "Memory" (replaces lines 447-449)

> Memory. A worker reads a state file window by window in window order and holds no file whole; a depth key reads its
> two writes' files side by side, two windows at a time. A worker holds 1.83 GB at one write (SCHEDULE's 1,016 sums and
> keys, the floor's 1,020 `Z_s` and one rung's 1,016 keys, CHAIN's 960 sums, RETURN's 528 group sums and 528 `Sigma_a`,
> 128 twin sums); four workers 7.3 GB, under 12 GB. A worker that allocates more stops.

### Mend row

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| holes | resources leave out lag twins and the depth key's second file (HO H19) | recounted: 0.99 GB and 13.6 GB as the review says | fixed in section 10: no lag twins (D10), files streamed, 1.83 GB a worker, 7.3 GB for four |

---

## 3. Disk plan (FE H8; D12(i))

### Checked

`df -B1 /`: 55,434,006,528 bytes free (DECISIONS says "53 GB now": `df -h` prints 52G; the byte count is 55.4e9).
One write's file: 4,096 x 256 x 192 x 4 = 805,306,368 bytes. Write 0 enters no key (D1), so a set is writes 1 to 12:
9,663,676,416 bytes. G12's eleven one-write sets at `N = 4,096`: 8,858,370,048 bytes. The floor's carriers are formed
from sums (section 1), so they need no copy on disk; G17 rotates on the fly.

### Stake text: G15 and section 10, "Disk" (replaces lines 449-452 and joins G15)

> Disk. One set's states at a time: writes 1 to 12, 9.66e9 bytes; write 0 is not written. The order holds at most one
> set and one 0.81e9-byte plant copy (G14), 10.5e9 bytes, against 55.4e9 free at the mend: 44.9e9 stays free, above the
> 30 GB floor. G15's synthetic files are G12's eleven sets A to K (A BEAT, B SYN-13, C SYN-5, D SYN-MOVED, E SYN-17,
> F SYN-ONE, G SYN-DRIFT, H SYN-BEAT-DRIFT, I SYN-TWIST, J SYN-SIGMA, K NL-BEAT), each one write of `N = 4,096`
> windows, `[4,096][256][192]` f32, 805,306,368 bytes, 8.86e9 in all. They are written at step 2, before any set's
> states, read by the blind author's scripts, compared, and deleted before V6D's states are written. The disk probe
> runs before each write of files and stops the run below 30 GB free.

### Mend row

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | G15 reads files, section 10 keeps synthetic sets in memory, disk too small (FE H8) | `df -B1`; file sizes by arithmetic | fixed in G15 and section 10: eleven files named A to K, 8.86e9 bytes, written step 2, deleted before V6D; peak 10.5e9 |

---

## 4. Order of runs (FE H6, HO H14, SN N2; D12(r))

### Checked

`which wasm-tools` empty. `wasm_tools.txt`: kernel.wasm (sha256 `ce5ead1d0b121d3c...`, 279,697 bytes) and gw.wasm
(`319939cf24901a45...`, 5,518 bytes) rebuild byte for byte under 1.263.0 and 1.264.0 alike. The repository names
1.263.0 for kernel.wasm (`engine/kernel/SPEC_WGSL.md:13`, `SPEC_WGSL_AMEND2.md:12`, `WGSL_RESULTS.md:6`), 1.264.0 in
`conformance/unify/hand9_runs/gk0_wasm.txt:2`. 1.263.0 is chosen: it is the version the kernel's own record names.

Found while checking (not in any review): `engine/kernel/build.sh` concatenates every `src/*.wat` and excludes only
`00_memory_gw.wat`, `00_memory_ww.wat` and `w0_waterwalk.wat` when `00_memory.wat` is present. The two new files
`src/00_memory_gwd.wat` and `src/g1_goldworm_dense.wat` would enter `kernel.wasm` (a second memory export, a second
`$HEADGW`) and break G5. WATER-WALK-1 added its names to that list (commit `f991ff3b5`). `build.sh` is a changed file.

### Stake text: section 10, "Order" (replaces lines 437-439)

> Order. Step 0, before the instrument commit: `cargo install --locked wasm-tools --version 1.263.0 --root <run scratch>`,
> `wasm-tools --version` printed; G5 is red on any other version. `engine/kernel/build.sh`'s exclusion list gains
> `00_memory_gwd.wat` and `g1_goldworm_dense.wat`; `kernel.wasm` rebuilds byte for byte with it (G5). Step 1, run 0:
> fetch the text (section 5), G2 on run 0's TEXT read, POSITION and TEXT on the four tables. Step 2: G3 to G13, the
> plants, G15's eleven files and the blind comparison, G17. Step 3, one set at a time in the order V6D, DS, S32, V6Q32Z:
> the set's states, G14, G2 on `host_states.mjs`'s log, the reads; the set's files deleted before the next set's.
> Step 4: the results.

Sheet (SN N2), stake block and section 9:

> The blind author's sheet is `conformance/omega/KEY_BEAT1_SHEET.md`, written with this mend and read by its readers.
> The freeze commit records its sha256 on the `frozen at:` line. G15's sheet is that file, unchanged.

### Mend rows

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | wasm-tools absent, no version, nothing installs it (FE H6) | `which`; both versions rebuild both modules (`wasm_tools.txt`) | fixed in section 10 step 0 and G5: 1.263.0, version printed, red on another |
| holes | G5 names no wasm-tools version (HO H14) | as above; `SPEC_WGSL.md:13` | fixed in the regime line and G5: 1.263.0 |
| session | sheet not written; written after the freeze (SN N2) | `PROCESS.md` rule 2; GW-INFER-1's `frozen at:` line | fixed: sheet written with the mend, sha256 at the freeze |

---

## 5. G0 and `new_files` (FE H7; D12(o))

### Stake text: G0 (joins line 351) and the numbers block's `new_files` (replaces line 596)

> G0. The files of the instrument are the list `conformance/omega/key_beat1/files.sha256`, every new and changed file
> below with its sha256; G0 is red on any difference. Changed: `engine/kernel/build.sh` (two names added to its
> exclusion list).

```
new_files: conformance/omega/KEY_BEAT1_STAKE.md, conformance/omega/KEY_BEAT1_SHEET.md,
  conformance/omega/KEY_BEAT1_RESULTS.md, conformance/omega/key_beat1_prefreeze/design/,
  conformance/omega/key_beat1/files.sha256, conformance/omega/key_beat1/run.sh,
  engine/kernel/SPEC_GOLDWORM_DENSE.md, engine/kernel/build_gwd.sh, engine/kernel/pinsgwd.json,
  engine/kernel/src/g1_goldworm_dense.wat, engine/kernel/src/00_memory_gwd.wat,
  engine/kernel/host_states.mjs, engine/kernel/cal_score.mjs, engine/kernel/pe_cross.mjs,
  engine/kernel/kb_io.mjs, engine/kernel/kb_linalg.mjs, engine/kernel/kb_keys.mjs, engine/kernel/kb_reads.mjs,
  engine/kernel/kb_haar.mjs, engine/kernel/kb_synth.mjs, engine/kernel/kb_gates.mjs,
  engine/kernel/gates_kb.mjs, engine/kernel/plants_kb.mjs,
  engine/crates/holon-kernel-ref/examples/goldworm_dense.rs, engine/crates/holon-kernel-ref/examples/gwdense.rs,
  engine/crates/holon-kernel-ref/examples/gwdense64.rs, engine/crates/holon-kernel-ref/examples/kbcores.rs
changed_files: engine/kernel/build.sh
```

`kbcores.rs` writes the three cores (V6D from the safetensors in the layout of RATCHET's `abg_export.py` lines 58-67 by
the name map of `path1.py` lines 36-43; DS and V6Q32Z by the draw rule at their tensor indices); `gates_kb.mjs` runs
G4 to G13 and prints each row; `plants_kb.mjs` builds and runs the plants; `kb_io.mjs` is the one reader of the text
(window extractor and read log). Paths for the Rust examples follow the crate of `gwcore.rs`; the integrator matches them
to the instrument designer's names.

### Mend row

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | `new_files` omits files the stake builds (FE H7) | section 7's seven `kb_*.mjs`, core writer, harness, list file absent at line 596 | fixed in G0 and the numbers block: 27 new paths, `build.sh` changed, list file compared by G0 |

---

## 6. G2 per host (HO H11)

### Checked

Draft 1 lines 356-358 and 437-439: G2 at run 0; `host_states.mjs` first reads at step 3, `cal_score.mjs` at G6. Review
is right: the log clause compares nothing at run 0.

### Stake text: G2 (replaces lines 356-358)

> G2. Every program that reads the text reads it through `kb_io.mjs`, which logs each `[start, end)` read. G2 runs on
> each log after its program reads: run 0's TEXT read (1,048,576 bytes), `cal_score.mjs` at G6 (2,070,988 bytes),
> `pe_cross.mjs` and G4's windows at G7 and G4 (32 windows, 8,192 bytes each), and `host_states.mjs` at each set
> (1,048,576 bytes, starts `s_j = 17,764,697 + 410 j`). G2 is red on a byte outside the program's staked range or a count
> other than the printed one. P2: a copy of `host_states.mjs` reads from `s_j - 1`; its log holds byte 17,764,696 and
> G2 convicts it.

Mend row:

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| holes | G2's log check runs before any host reads (HO H11) | draft lines 356-358, 437-439 | fixed in G2: per program, after it reads, counts printed; P2 planted in a copy of `host_states.mjs` |

---

## 7. G6 and P6b (HO H3, BA H3, FE H4)

### Checked

`PREREG_CAL1.md` lines 16-19: positions `17,764,697 + 8 + 13 k`, 129,429 of them, blocks of 16. Block 0's last target
17,764,900, unclamped start 17,764,645: 52 bytes below 17,764,697. Block 1 starts at 17,764,853 (no clamp). 8,090
windows; bytes read with the clamp `8,089 x 256 + 204 = 2,070,988`, without `2,071,040` (difference 52). All three
reviews agree; the score bar cannot convict (16 x 8 / 129,429 = 9.9e-4).

### Stake text: G6 (joins lines 370-373)

> G6 also takes `cal_score.mjs`'s read log (G2): no byte below 17,764,697, none at or above 19,447,282, count 2,070,988,
> EXACT. P6b (the clamp removed) reads 52 bytes below 17,764,697 and 2,071,040 in all; G6 convicts it on the log.

Mend rows:

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| holes | G6 cannot convict P6b (HO H3) | `PREREG_CAL1.md:16-19`; 52 bytes, 2,070,988 vs 2,071,040 | fixed in G6: read log, count EXACT; P6b lands 52 |
| bars | same (BA H3) | same | fixed with HO H3 |
| feasible | same (FE H4) | same | fixed with HO H3 |

---

## 8. G7's distance (HO H20, BA H13 part a)

### Stake text: G7 (replaces "the largest logit distance `d(K, PE)`", lines 374-376)

> `e(K, PE)`, the maximum over the 32 windows (`j = 0, 128, ..., 3,968`), their 256 positions and 256 logits of
> `|K - PE|`; the planted distances (a), (b), (c) are read in the same `e`.

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| holes | G7's distance undefined and reuses `d` (HO H20) | `d` defined at line 237 as phase distance | fixed in G7: `e(K, PE)`, max abs over windows, positions, logits |
| bars | G7's `d(K, PE)` names no quantity (BA H13 a) | same | fixed with HO H20 |

---

## 9. P4b (HO H13)

### Checked

Dense step reads row `i` of `fproj` at `i x 768` (draft line 174). Under stride 192 row 0 still starts at 0: `x[0]` at
write 2 unchanged; the other 191 differ (each row `i >= 1` starts elsewhere). Largest index read
`191 x 192 + 767 = 37,439 < 147,456`, inside the tensor. So 191 a state.

> G4 fails if no state value at write 2 differs. P4b lands 191 values a state, the total over states printed.

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| holes | P4b changes 191 values a state, not 192 (HO H13) | stride arithmetic, row 0 at 0 under both | fixed in G4: "no value differs" fails; lands 191 a state |

---

## 10. G5 and the memory sentence (HO H17; D12(l))

### Checked

`SPEC_GOLDWORM.md` section 5, offsets from `$HEADGW = 0x10000`: CORE at 0x250000, size 0xA90000; `gw.wasm` memory 126
pages. CORE's end offset `0x250000 + 0xA90000 = 0xCE0000`; absolute `0x10000 + 0xCE0000 = 0xCF0000 = 13,565,952 =
207 x 65,536`. `DH` in the spare at offset 0xAB00: 768 f32 = 0xC00, ends at offset 0xB700, under KC at 0x10000.

> Memory (absolute addresses): `$HEADGW` at 0x10000; the lane's map from it, `DH` at 0x1AB00 to 0x1B700, KC at
> 0x20000, VC at 0x140000, CORE at 0x260000, 0xA90000 bytes, end 0xCF0000 = 207 pages, the module's memory 207 pages.

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| holes | memory sentence mixes offsets and an absolute end (HO H17) | `SPEC_GOLDWORM.md` section 5 map; arithmetic above | fixed in section 4: every address absolute, end 0xCF0000 = 207 pages |

---

## 11. G3 (FE H10)

### Checked

`pinsgw.json`: eight live families (gw-logits 16, gw-state 2, gw-codes 2, gw-hash, gw-read, gw-leaf, gw-dot 15,
gw-refuse 34) and `gw-fit` "pending". `gategw.mjs --standalone` prints 61 rows (`STEP3_RECORD.md:16`, 61 rows each,
0 red, H-W and H-S). Found while checking: `gategw.mjs` times S32/T2 (line 119) and prints a "speed (decides
nothing)" line (line 313); the stake says nothing is timed and GW-INFER-1's times stay sealed.

> G3. `gategw.mjs --standalone` on the lane's pins, all eight families of `pinsgw.json` (`gw-fit` is pending and no pin),
> 61 rows, 0 red. Its `speed` line is dropped by the host before any screen or file (`grep -v '^speed '`), unread.

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | G3 says "its 16 pins" (FE H10) | `pinsgw.json` families; `STEP3_RECORD.md:16` 61 rows | fixed in G3: eight families, 61 rows; the timing line dropped unread |

---

## 12. The dense WAT is a copy (FE H11; D12(l))

> `g1_goldworm_dense.wat` re-states `$gw_attn`, `$gw_block`, `$gw_forward` and `gw_core` at the dense tensor index
> (`bi = 4 + 8 l`, 52 OFFS entries) and adds the dense MLP; `g0_goldworm.wat` stays byte-identical. G4 convicts a
> drift between the copy and `g0` (P4a, P4b).

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | "items unchanged" describes a copy (FE H11) | `g0_goldworm.wat:211,215` `bi = 4 + 12 l`, 76 OFFS at 496 | fixed in section 4: a copy at `bi = 4 + 8 l`, 52 OFFS |

---

## 13. Name map (FE H12; D12(m))

> V6D's tensors are read by name from the safetensors through RATCHET's `experiments/kindscope/path1.py` lines 36-43
> (`wte` 37, `wpe` 38, the block map `B` 39-42, `lnf` 43), imported by `abg_export.py` lines 8-9, in the layout order of
> `abg_export.py` lines 58-67; V6Q32Z keeps the same names (D12(m)).

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | cited `abg_export.py` lines do not carry the name map (FE H12) | RATCHET `8e3ae80`: `path1.py:36-43`, `abg_export.py:8-9, 58-67`; header 53 tensors | fixed in section 5: cite `path1.py:36-43` beside 58-67 |

---

## 14. RETURN's positions (FE H13; D12(n))

> RETURN's pooled lag key at lag `k` takes positions `t = 1..255 - k` (pairs `(t, t + k)`), at stride 8 (section 10).

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | pooled position range unstated (FE H13) | draft line 280-281; position 0 is one byte | fixed in section 6: `t = 1..255 - k`, stride 8 |

---

## 15. Text source (FE H9, SN N3; D12(j))

> The text is `TinyStories-valid.txt` of the dataset `roneneldan/TinyStories`, fetched at run 0 from
> `https://huggingface.co/datasets/roneneldan/TinyStories/resolve/main/TinyStories-valid.txt` into the run's scratch
> when absent; the file RATCHET's `PREREG_VOCAB1.md:19` and `PREREG_ORIGIN1.md:39` name by the same sha256. G2 refuses
> any other size than 19,447,282 bytes or another sha256. `TinyStoriesV2-GPT4-valid.txt` is not used.

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| feasible | text has no named source or fetch step (FE H9) | URL and size per FE H9 and D12(j) | fixed in section 5 and run 0 |
| session | text's source not named (SN N3) | same | fixed with FE H9 |

---

## 16. Section 17 (SN N1; D12(p))

> 17. Positions taken. (a) RATCHET's hold: the campaign writes nothing in RATCHET and runs nothing in its checkout; it
> reads committed files at `8e3ae80` by path. (b) The family level 0.01 and the share bar 0.8 are staked as written,
> with section 6's derivations. (c) Early positions are read with the rest, `t = 1..254`. (d) wasm-tools 1.263.0,
> installed at step 0 and printed by G5. (e) S32 and V6Q32Z are printed on the reduced program and decide no word; DS
> is the architecture control. (f) `GANTT.md` and `CAMPAIGNS.md` are root documents; their rows go before the research
> lead before they are committed. The reading of the lead's words of 2026-12-21 is the one item the lead can overrule.

Task line (line 45): "process is the session's; the rows of root documents go before the research lead."

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| session | section 17 routes process items to the lead (SN N1) | draft lines 45, 534-541 | fixed in section 17: six positions taken |

---

## 17. Section 18 (SN N4; D12(q))

> 18. After the results: the independent read; then a comment on RATCHET issue 43 with the measured result, its text
> put before the research lead first. With the freeze, the design files of the mend are copied into
> `conformance/omega/key_beat1_prefreeze/design/` and committed.

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| session | section 18 leaves out two steps (SN N4) | draft 543-546 | fixed in section 18 |

---

## 18. Return carriers (SN N5; D12(s))

> G12's return carriers on V6D's writes 6 and 12: the gate at `a = 1,024` times the write's state rms; beside it the
> same carrier at `a = 32` and `a = 1` on the same writes, printed, deciding nothing. The results state the smallest
> printed amplitude at which RETURN reads 15. Cost: 3 rungs x 561 polar factors a write, counted in section 10.

| lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|
| session | return carriers swamp the states (SN N5) | draft 404-407 | fixed in G12: a = 1,024 gate, 32 and 1 printed |

---

## 19. Numbers and derivations

All from `cost_model.py` / `planB.py` (no draws; sizes as named) or arithmetic shown above.

- Plan total 9.536e13 ma at `P = 1e8`, `PHI = 5e7`; ceiling holds for `P <= 1.081e8`.
- Polar factors: 570,198. Everything else: 3.834e13.
- Fallback (if numerics reports `1.08e8 < P <= 1.37e8`): V6D's floor also at rungs 16, 1, 1/16: total 8.236e13 at
  `P = 1e8`, ceiling `P <= 1.373e8`.
- Draft-1 program in the same model with D1 to D11 (all rungs, CHAIN direct, reduced CHAIN at 12 writes): 1.164e14 at
  `P = 1e8` (ceiling `P <= 7.6e7`).
- Dense step 2,999,424 ma a byte; traced 1,672,320; forward total 3.487e13.
- Memory 1,831,993,344 bytes a worker; 7.33e9 for four.
- Disk: set 9,663,676,416; G15 files 8,858,370,048; peak 10.47e9; free 55,434,006,528 at the mend.
- CAL-1 bytes read 2,070,988 (unclamped 2,071,040).
- P4b 191 a state; index ceiling 37,439 < 147,456.
- Memory end 0xCF0000 = 207 pages.

## 20. Assumptions from other designers; conflicts with DECISIONS

- `P = 1.0e8` and `PHI = 5.0e7` are placeholders for designer "numerics"; the plan holds to `P = 1.08e8`.
- DS's floor at three rungs {16, 1, 1/16} departs from D6's five rungs on DS. The gate rung `a = 16` stays on every
  read write of V6D and DS. The rung set is designer A1's call; if A1 keeps five on DS, the total is 1.084e14 at
  `P = 1e8`, over the ceiling unless numerics reports `P <= 8.75e7`.
- CHAIN's null by quarters (no split-half keys): a split-half null adds about 47,000 polar factors a set (about 1e13
  over V6D and DS); designer A2's call.
- G17 at G15's scope (writes 1, 6, 12 and the depth keys D_1, D_6), not the whole V6D program.
- DECISIONS gives "53 GB now"; the byte count is 55,434,006,528 (df -h rounds to 52G).
- DECISIONS does not name `build.sh`'s exclusion list; without its edit `kernel.wasm` changes and G5 is red.
- `gategw.mjs` prints a timing line (line 313) that the stake's "nothing timed" forbids reading; G3 drops it.
