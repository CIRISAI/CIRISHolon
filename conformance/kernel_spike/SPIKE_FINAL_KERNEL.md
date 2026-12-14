# SPIKE: one final kernel (2026-12-13)

Engineering spike, read and measure only. No tracked file outside this report and the scratch directory
`engine/kernel/spike/final/` was written; nothing was committed, pushed or merged; no GPU job ran; no staked read was
taken. Every build and gate run went through `grace-sched` at `nice -n 19`. Scratch scripts and outputs:
`engine/kernel/spike/final/` (`build.sh` copy, `frags/{A,B,C,J,R}`, `out/`, `gates_run.sh`, `mem.mjs`, `mem_all.sh`).

**The finding in two sentences.** Across the 16 kernel trees surveyed, every fragment that two forks share is
byte-identical except `00_memory.wat` (12 versions) and `d0_hand1.wat` (3 versions), and no function, global or
export name is defined in two different fragment files; the joins are blocked by memory pages, not by code. The
lanes' line (S1X, TS, C, D, GW, W, X2, D-W) is append-only and already disjoint up to page 5787; the collisions are
all in pages 497 to 524, where HAND-1 (499), HAND-5 (500) and WC (499 to 508) sit on S1X's region, three of them on the
same byte `0x1F30000`.

## 1. Inventory

Kernel trees found by scanning every worktree (`git worktree list`, 89 entries) for `engine/kernel/kernel.wasm`. Forty
worktrees carry the old base `fcb2b1be` (21 fragments, 497 pages) unchanged and are not forks. The forks, by their
`kernel.wasm` digest:

| fork (branch, worktree) | wasm | bytes | sha256 (16) | pages | pages owned (fragment) | fork-only fragments (lines) | exports | merged to origin/main | uncommitted kernel work |
|---|---|---|---|---|---|---|---|---|---|
| base (`hand1/kernel-read`, `wt-hand`; `omega/barrington-kernel`) | kernel.wasm | 119,108 | fcb2b1bea4f9c5ec | 497 | 0 to 496 (S0 to L1; L1 `b0_loop1` at 496) | 21 base fragments, 5,035 lines | 101 | yes | none |
| HAND-1 (`hand1/drive-amend2`, `wt-hand1d2`; same on origin/main) | kernel.wasm | 130,090 | 3694277fa89d53b6 | 500 | 499 (`d0_hand1`, H1_* and H1R_*) | d0_hand1 (1,129 in the pinned build) | 108 | yes | none |
| HAND-1 + read (same) | kernel_read.wasm | 134,712 | 519ce282d92284b0 | 500 | 499 | d0_hand1 (1,640) | 110 | yes | none |
| HAND-5 (`hand1/drive-amend2`) | kernel_h5.wasm | 144,370 | 300e34257f6ab9cf | 501 | 500 (`h5/e0_hand5`, H5_*) | h5/00_memory (91), h5/e0_hand5 (945) | 117 | no (58 ahead) | none (gate G-DW, G-DWa running under the scheduler at survey time) |
| L2 + HAND-1 (old) (`hand1/kernel-lane`, `wt-hand1k`) | kernel.wasm | 145,443 | c59c926393d44c31 | 500 | 497 to 498 (`c0_beat2`), 499 (`d0_hand1` v726) | c0_beat2 (1,504), c1_table_l2 (150), d0_hand1 (726) | 123 | no (122 ahead) | none |
| L2 (`unify/price-form2-run`, `wt-pf2run`) | kernel.wasm | 138,603 | f48c20f79387a8f1 | 499 | 497 to 498 | c0_beat2, c1_table_l2 | 117 | no (120 ahead) | `gpu/STOP` (untracked) |
| WC (`kernel/wc-build`, `wt-wc`; same binary on `unify/word-cost4`, `omega/one-read1-run`) | kernel.wasm | 126,420 | 6fe2bdea1fb6065e | 509 | 499 to 508 (`c0_words`, HEADWC `0x1F30000`) | c0_words (663), c1_table_wc (49) | 123 | no | none |
| S1X lanes M, R (`kernel/s1x-build`, `wt-s1x`; same on `kernel/s1x-br3`) | kernel.wasm | 184,869 | c2e47b50e4a8f8f1 | 525 | 499 to 524 (`d0_modex` HEADX `0x1F30000`, `d1_blockx` 508, kreadx) | d0_modex (2,689), d1_blockx (828), d2_kreadx (162), d3_axisx (15), d4_table_s1x (19), d5_table_s1x_r (2) | 119 | no | none |
| S1X hosts (`omega/one-read1-hosts`) | kernel.wasm | 184,711 | 7a6214de8c4accbf | 525 | 499 to 524 | as S1X without d3_axisx | 118 | no | none |
| TS (`kernel/ts-build`, `wt-ts`) | kernel.wasm | 194,308 | 06805289f4189311 | 910 | 525 to 909 (`e0_two_sector`) | + e0_two_sector (917) | 127 | no | none |
| lanes C, D (`kernel/ripples-lanes`, `wt-ripples-lanes`) | kernel.wasm | 227,674 | 60a466815a693614 | 950 | 910 to 941 (`d6_corrx`), 942 to 949 (`d7_digitx`) | + 01_splitmix (10), d6_corrx (1,649), d7_digitx (668) | 142 | no | none |
| GoldWorm (`kernel/goldworm`, `wt-goldworm`) | kernel.wasm, gw.wasm | 233,201; 5,518 | 56f255def12449fe; 319939cf24901a45 | 1206; 126 | 1078 to 1205 (HEADGW `0x4360000`); 950 to 1077 reserved for SPEC_TRACE | + g0_goldworm (638), 00_memory_gw (7) | 157; 16 | no | 8 untracked step-4 files (`gate_gw/gw0t.mjs`, `gw6.mjs`, `step4_gw6.sh`, `step4_plants.sh`, 4 logs) |
| lane W (`kernel/lane-w`, `wt-lane-w`) | kernel.wasm | 233,166 | 488faa8aaea2e4f7 | 1784 | 1206 to 1783 (`d8_walkw` HEADW `0x4B60000`) | + d8_walkw (544) | 152 | no | none |
| B2X (`kernel/b2x`, `wt-b2x`) | kernel.wasm | 233,639 | 889e70220bd08b89 | 1785 | 1784 (`c0_x2`) | + c0_x2 (577) | 160 | no | none |
| lane D-W (`omega/ripples-reads`, `wt-ripples-reads`) | kernel.wasm | 231,795 | 4134a5bc22149e92 | 5788 | 1785 to 5787 (`d9_doublex`, SDW_BUF1 at page 3786) | + d9_doublex (391) | 153 | no | 2 untracked (`gate_s1x/xw6dw.mjs`, `xw6dw.sh`) |
| CELL (`unify/cell-beat1`, `wt-cell`) | kernel_cell.wasm, kernel_cell_on.wasm, kernel_cell_on192.wasm | 6,138; 8,773; 8,775 | 8ca80cae0610f354; a8597f586bf63d14; 32c31faeba96197e | 90; 90; 306 (declared with no maximum) | own modules | src_cell/, src_cell_on/, src_cell_on192/ | 11; 18; 18 | no (36 ahead) | none |
| side modules (on origin/main) | b2, b3, b4, b5, dp1 | 15,451; 10,609; 32,166; 27,206; 11,439 | 53d4cd26; a19d98a6; 36849ea6; 509239a3; 2426f676 | 16; 112; 288; 80; 1024 | own modules | b2/85 (1,703), b3/86 (1,261), b4/{00_trig 372, 81 731, 82 595, 87 1,453}, b5/{00_trig 372, 10 802, 20 996, 88 338}, dp1/86 (1,153) | 27; 24; 26; 18; 41 | yes | none |

Sources: `wasm-tools print` of each binary (pages, exports), `sha256sum`, `git merge-base --is-ancestor <branch>
origin/main`, `git status --short -- engine/kernel`. Fragment line counts: `wc -l`. Page ownership: every
`(global $X i32 (i32.const ...))` at or above `0x10000` in each fragment, read as `addr >> 16`; the lanes' plan in
`wt-goldworm/engine/kernel/SPEC_GOLDWORM.md` section 5 and `wt-s1x/engine/kernel/SPEC_S1X.md` section 3 and amendment
A section 3.

SPEC files beyond the base set: HAND-1 `SPEC_HAND1*.md` (with DRIVE amendments 1 to 9, READ), HAND-5 `SPEC_HAND5*.md`
(4 files); L2 `SPEC_L2_AMEND{1,2,3,_JOINT,_R7}.md`, `SPEC_L2_RULINGS.md`; WC `SPEC_WC_AMEND{1,1_BIND,2,3}.md`; S1X
`SPEC_S1X_AMEND1..9.md` (8 and 8_A1 on lane-w, 9 and 9_REVIEW on ripples-reads), `SPEC_TS*.md`; B2X `SPEC_B2X_AMEND1.md`;
CELL `SPEC_CELL*.md`. The base set (on every tree) already holds `SPEC.md`, `SPEC_S1..S4`, `SPEC_L1/L2`, `SPEC_S1X`,
`SPEC_TRACE`, `SPEC_WC`, `SPEC_B2X`, `SPEC_GOLDWORM`.

Certification on record (origin/main `CAMPAIGNS.md` lines given): WC amendments 1 and 2 certified with the GPU lane,
outcome (a) (128 to 133); lane R certified with the device, (a) (138 to 148, kernel `c2e47b50`); TS steps 1, 2, 5 and the
device step 8 (151, 181), its letter read on `06805289` (198); lanes C and D certified with the device, (a) (927 to 938);
lane W certified with the device, letter (a), kernel `488faa8a` (421 to 429); B2X read, XG0 to XG9 green (331 to 353);
L2's point rule certified on WASM and the GPU-native lane, outcome (g) (`L2J_RESULTS.md`, `676ec4e1`; 79, 397); HAND-5's
four-band integrand certified on `kernel_h5.wasm` (`hand1/drive-amend2:CAMPAIGNS.md` 654). GoldWorm: step 3 joined at 1206
pages with GW1, GW3, GW4, GW5, GW-SM exact (`wt-goldworm/engine/kernel/GOLDWORM_LANE_LOG.md`); step 4 (device) is
uncommitted. D-W: contract frozen and step 1 (referee and pins) certified (`16edcdfc`; CAMPAIGNS 953 to 956); its kernel,
device tier and letter are owed.

Reproducibility, measured (scratch builds `out/A`, `out/B`, `out/C`): `wt-hand1d2/engine/kernel/src` builds to
`519ce282` (= `kernel_read.wasm`), `build_h5.sh`'s set builds to `300e3425` (= `kernel_h5.wasm`), and the local main
checkout's older `d0_hand1.wat` (1,129 lines, `52c84f69`) builds to `3694277f` (= `kernel.wasm`). So on origin/main and
`hand1/drive-amend2` the tracked `kernel.wasm` is the pinned HAND-1 binary and is not what the branch's own `src/` builds;
`kernel_read.wasm` is. The local main checkout (`/home/emoore/CIRISHolon`, branch `main` at `eea21034`) is 55 commits
behind origin/main (`a0a76a5f`).

## 2. Collisions

**Fragments.** 68 fragment files across the 16 trees. Byte-identical wherever shared, except:

- `00_memory.wat`: 12 versions. All differ from the base only in the `(memory N N)` line, plus one header global each for
  L2 (`$HEADL2 0x1F10000`), WC (`$HEADWC 0x1F30000`) and GoldWorm (`$HEADGW 0x4360000`). HAND-5 replaces the file whole
  (`h5/00_memory.wat`, 501 pages), so the HAND-5 build and every lanes build cannot both take their own copy.
- `d0_hand1.wat`: 3 versions. `52c84f69` (1,129 lines, the pinned `kernel.wasm`), `2f05edbb` (1,640 lines, adds stage A2,
  the read; on origin/main and `hand1/drive-amend2`), `1207434e` (726 lines, `hand1/kernel-lane`, before the optimised
  evaluator). The 1,640-line version is a superset; the join takes it.

**Names.** Over 1,625 distinct (fragment, kind, name) triples, no `func`, `global` or `export` name is defined in two
different fragment files (the only repeats are the three `00_memory` variants). Concatenating any set of the fork-only
fragments parses; the trial join below confirms it for L2 with HAND-1 and HAND-5.

**Pages.** The lanes' line was planned append-only and is disjoint: S1X 499 to 524, TS 525 to 909, C 910 to 941, D 942 to
949, TRACE reserved 950 to 1077, GW 1078 to 1205, W 1206 to 1783, X2 1784, D-W 1785 to 5787 (`SPEC_GOLDWORM.md` section
5; `SPEC_B2X` amendment 1; `SPEC_S1X_AMEND9.md`). S1X's own text puts its region "directly above L2's region" (`SPEC_S1X.md`
section 3), so L2 at 497 to 498 fits the lanes' line too. The collisions:

| page | claimed by | same byte |
|---|---|---|
| 499 | HAND-1 (`H1_IN 0x1F30000`), WC (`HEADWC 0x1F30000`, `WCMETA 0x1F30100`), S1X (`HEADX 0x1F30000`, `SX_LAMS 0x1F31000`) | `0x1F30000` three ways |
| 500 | HAND-5 (`H5_IN 0x1F40000`), WC (`WCF1 0x1F40100`), S1X (`SX_MIO 0x1F40000`) | `0x1F40000` two ways |
| 501 to 508 | WC (`WCB0` to `WCBM1`), S1X (region 499 to 515; `HEADR 0x1FC0000` at 508) | `0x1FC0000` region |

So HAND-1, HAND-5 and WC each collide with the lanes' line and with each other, and HAND-1 with WC. Nothing else
collides.

**Duplicated routines** (function bodies equal after removing the tier prefix and comments; `spike/final` scratch
`funcs.mjs` over every fragment):

- `l1_sincos` (b0_loop1) is the one sin/cos of the main kernel. Callers: L1 (11), HAND-1 via `h1_expi`, HAND-5 via
  `h5_expi`/`h5_sin`/`h5_cos`, L2 via `b2_expi`, WC (4), X2 (1). It is copied whole, with `l1_wrap`, `atan` and `a_exp`,
  into `b4/00_trig.wat` and `b5/00_trig.wat` (the two copies byte-identical, 372 lines).
- Wrappers repeated per tier with identical bodies: `expi` (h1, h5, b2), `inv` (h1, h5, b2), `m`, `v`, `vset`, `st2`, `vs`
  (h1 and b2). HAND-1's helpers are L2's, renamed.
- Complex multiply: `l1_cmul` = `x2_cmul` = `sx_cmul` (283 normalised bytes each). Three `atan2` (`b2_atan2`,
  `h1_atan2`, `sx_atan2`, with `sx_atan2p`).
- The 64-point box rule: `h1_eval_box64` (d0_hand1 line 1586) and `h5_eval_box64` (e0_hand5 line 898) are the same 4 x 4 x
  4 Gauss-Legendre loop over `H1_GX`/`H1_GW`, weight `((((w_i w_j) w_k) h0) h1) h2` and the same accumulation order;
  they differ only in the evaluator called and the IN/OUT block.
- The 4 x 4 complex matrix products: `h1_mmul_*`, `m4_mm` (TS), `sx_mm_ent`, `l1_mmul`.
- The exact-arithmetic side modules: 19 `cyc_*`, `mx2_*`, `chk_*`, `frame32` bodies are shared between `b4/81_b4_exact`
  and `b5/10_b5_exact` (and `chk_add`/`chk_sub` with `dp1`).

**Exports.** Every tier but S0 exports under its own prefix (`w3_`, `x3_`, `g_`, `n_`, `a_`, `r1_`, `l1_`, `l2_`, `wc_`,
`x2_`, `h1_`, `h5_`, `sx_`/`sxm_`/`sxr_`/`sxc_`/`sxd_`/`sxw_`/`sxdw_`, `ts_`, `gw_`); S0 exports bare names (`init`,
`frame`, `digest`, ...). No export name clashes.

**Device code.** Two separate WAT-to-CUDA translators: `engine/kernel/gpu/translate.mjs` (452 lines; L2 and HAND-1, inline
PTX `add.rn.f64` etc.; on `hand1/kernel-lane`, `unify/price-form2-run`) and `engine/crates/holon-gpu/s1x/translate.mjs`
(469 lines; the lanes, plain C operators, `rint`; on every lanes branch). Hand-written device files: `holon-gpu/s1x/`
`sxm.cu sxr.cu sxc.cu sxd.cu sxw.cu step1.cu`, `holon-gpu/kernels/wc.cu` (WC), `engine/kernel/gpu/{l2gpu.cu,
hand1_gpu.cu, native.cuh, hand1_native.cuh, l2rt.cuh, l2count.cuh}`.

## 3. Gates

Every gate reads its pins (referee outputs, JSON) and the kernel's function outputs; none recomputes the referee.
Classified by what a join does to them (`grep` of every gate script; `scratch/gates.tsv`, 131 scripts):

| survives a join (function outputs only) | breaks on a join: page-count literal | breaks on a join: whole-kernel digest | breaks on a relocation: pointer literal |
|---|---|---|---|
| the bit lines of every gate below; whole gates: gate_hand1_drive{,2,3,4,5}, gatel2j, gatewc{,a,c}, gate_s1x/gatea, gatek, gatex2, gate_barrington2..5, gate_b2_bridge (18 of its 25 digests, B2-BRIDGE amendment 2) | measured: gate2 G8, gate3 J7, gate3n N7, gate4 A8, gatel1 LG4 (`!== 500 * 65536`), gate_hand1 HAND1G4, gate_hand1_read A2G1, gatel2 L2G4 (all want 500), gate_hand5.mjs (`=== 501`), gatex.mjs and gate_s1x/{xk0,xr4,plantsa,plantsk,mr1_run} (525), xg4.sh (508), gatets.mjs (910), gatec/gated (950), gatew and gate_w/xw4 (1784), gatex2_xg0.sh (1785), gatedw and the ripples_*.mjs (5788), gate_gw/gw4 (1206 / 126) | every `pins*.sha256` checked by `plants*.sh` with `sha256sum -c` (a `kernel.wasm` line beside the pins JSON line); gate_s1x/xa0.sh, ripples_*.mjs (kernel `4134a5bc`), gategw.mjs and gate_gw/step3_join.sh, gate_ts/tsg0, build_tsd.sh, the six B2-BRIDGE sums files; on WC every one of 11 `pins*.sha256` re-pinned to `6fe2bdea` | gate_hand1.mjs (`IN === 0x1F30000`), gate_hand5.mjs (`IN === 0x1F40000`), gatel1.mjs (`0x1F00000`), gatex2.mjs (`0x1E91000`) |

The pins JSON never carries the kernel digest, so a join re-pins only the `kernel.wasm` line of each `pins*.sha256` and
moves page-count literals; the lanes already do exactly this (`gate_w/xw4.sh`: "every earlier gate green ... with only
the page-count literal moved to 1784"; `GOLDWORM_LANE_LOG.md`: "21 pin files byte-identical").

**Recorded cost** (`grace-sched history`, mean wall seconds): the whole-lanes regression on a joined kernel, GW4 1,106 and
1,136, XW4 1,519 and 1,184, B2X XG0 1,271; lane W step 3 `gatew` 35, plants 100; GoldWorm step 3 gates and plants 77;
DRIVE-PROGRAM-1 gates 75, plants 67; BARRINGTON kernel gates 14; `gate_hand5` 1; CELL fork gate 114 (x7). The drivers'
twin gates are the dear ones: G-D2 71, G-D3 3,530, G-D4 4,566 (x4), G-D5 7,042 and 6,821. The XW4/GW4/XG0 lines rebuild
the referee with cargo; the kernel-side gates are node only.

**Measured here** (node gate wall seconds on this machine, `spike/final/step2.log`, under load): gate2 0.07, gate3 1.3,
gate3n 0.06, gate4 1.7, gatel1 6.0, gate_hand1 0.8, gate_hand1_read 1.8, gate_hand5 1.4, gatel2 69.5. The kernel-side
gates of the HAND and L2 line together cost under 85 s per binary. S0's `gate.mjs` did not run: its `pins.json` is
git-ignored (`engine/kernel/.gitignore` line 2) and generated by the referee with cargo; it is absent on
`hand1/drive-amend2` and present on `kernel/wc-build`, `kernel/s1x-build`, `kernel/b2x`.

## 4. Proposed final layout

**Memory map.** Keep the lanes' line where it is (it carries the most device certifications and its own join procedure)
and move the three colliding tiers above it:

| pages | tier | change |
|---|---|---|
| 0 to 496 | S0 to L1 (base) | none |
| 497 to 498 | L2 | none (its region, as frozen) |
| 499 to 524 | S1X lanes M, R | none |
| 525 to 909 | TS | none |
| 910 to 949 | lanes C, D | none |
| 950 to 1077 | SPEC_TRACE (reserved) | none |
| 1078 to 1205 | GW | none |
| 1206 to 1783 | lane W | none |
| 1784 | X2 (B2X) | none |
| 1785 to 5787 | lane D-W | none |
| 5788 | HAND-1 (was 499) | relocated |
| 5789 | HAND-5 (was 500) | relocated |
| 5790 to 5799 | WC (was 499 to 508) | relocated |
| 5800 | end: `(memory 5800 5800)` for the whole kernel | |

New tiers append above 5800 and each takes a page range in `00_memory.wat` by one `$HEAD<TIER>` global, never by
literals in its fragment.

**One `00_memory.wat`** holding every tier's header global and a generated `(memory N N)` line; `h5/00_memory.wat` and
`00_memory_gw.wat` retire.

**Fragment order** (the build concatenates by name): `00_memory`, `01_splitmix`, base `10` to `b1`, then shared numerics
`0n_*` before any tier (see 5), then the tiers in page order: `c0_beat2 c1_table_l2` (L2), `d0_modex` to `d5` (S1X),
`e0_two_sector` (TS), `d6 d7` (C, D), `g0_goldworm`, `d8_walkw`, `c0_x2`, `d9_doublex`, `f0_hand1` (renamed from
`d0_hand1`, which shares the `d0` prefix with `d0_modex`), `f1_hand5` (from `h5/e0_hand5`), `f2_words f3_table_wc`.
Renaming a fragment does not move its bytes; the digest of the concatenated module changes only through order.

**One build script** with per-tier inclusion: `build.sh --tiers base,l2,s1x,...` selects fragments from a manifest
(`tiers.tsv`: tier, fragments, pages, header global), writes `(memory N N)` as the top page of the included tiers, and
prints the module digest and each fragment's sha256. Two profiles are certified: `full` (every tier, 5800 pages) and the
per-campaign profile a driver loads (for example `base+hand1+hand5`). A profile's binary is a different digest; its
certificate is the fragment digests plus its function outputs.

**Export naming rule.** S0's bare names stay (frozen). Every other export is `<tier>_<verb>`, the tier prefix registered in
`tiers.tsv`; a build refuses an export whose prefix is not its fragment's tier, and refuses two fragments defining the
same name. Each tier exports `<tier>_in()` and `<tier>_out()` (HAND-1 and HAND-5 already do) and gates check
`<tier>_in() === HEAD<TIER>` from the manifest, not a literal.

**Join by digest, per fork.** For fork F with pinned kernel K_F:

1. Build the joined kernel J from the manifest. Record `sha256(J)` and the sha256 of every fragment; check every fragment
   F contributes equals F's branch head byte for byte (only `00_memory.wat` and relocated address constants differ, and
   the diff is printed).
2. Run F's gates on J with F's pins JSON unchanged: every bit line must be 0 differ. The pins JSON files must be
   byte-identical with git (the lanes' XW4 check).
3. The literals that name the kernel move once, in one commit alone before the gate run, saying what was seen: the
   page-count literal, the pointer literal (or its replacement by `<tier>_in()`), and each `pins*.sha256` `kernel.wasm`
   line to `sha256(J)`.
4. Run F's plants on J: every plant convicted.
5. Run every earlier fork's gates on J (the lanes' XW4/GW4 regression): green or in its recorded branch.
6. Device tier: retranslate J's reachable functions and rerun the device gate (`gpu_run.sh`, `gate_hand1_gpu.mjs`,
   `gatel2j_gpu.mjs`); the device code must equal its last certified text where the reachable set did not change.

**Join order** (fewest re-certifications first):

1. The lanes' three forks onto `kernel/ripples-lanes`: GW, W, X2, D-W (disjoint pages; already named as owed in
   CAMPAIGNS 352 to 353). Page literals move to 5788 once; B2-BRIDGE's six sums files rewritten once. Blocked on: GoldWorm
   step 4's 8 untracked files; D-W's kernel step (its fragment builds, its device tier and letter are owed) and its 2
   untracked scripts.
2. L2 (no relocation; its pages are free in the lanes' line). Its gates survive untouched; `gatel2j_gpu` reruns because
   the module text changed.
3. WC, relocated to 5790. `HEADWC` is one global, but `c0_words.wat` writes its own regions as globals from `0x1F30100`
   up; relocation rewrites 16 constants. Re-pin 11 `pins*.sha256`; rerun the GPU lane (`holon-gpu/kernels/wc.cu`).
4. HAND-1 and HAND-5 together, relocated to 5788, 5789 (they share `H1_META`, `h1_consts`, `H1_GX`/`H1_GW`). Blocked while
   HAND-5's G-DW and G-DWa run on `kernel_h5.wasm`; join after their read is recorded. Drivers `hand1_drive*.mjs` and
   `hand5_drive.mjs` read pointers through exports (no `0x1F3`/`0x1F4` literal in them), so only the two gates' pointer
   literals move.
5. CELL and the side modules (b2 to b5, dp1) stay their own modules; they share no memory with the kernel. Their
   duplicated numerics move to the shared fragment by a separate join each, if at all.

Held: none of the forks surveyed belongs to campaign 109.

## 5. Optimisations that belong in the final kernel once

- **One numerics fragment** (`02_num.wat`): `sincos` (today `l1_sincos`, trapping outside `|x| < 64`), `expi`, `inv`,
  `cmul`, `atan2`, `acos`, `asin`, the 4 x 4 complex product, the 2 x 2 helpers (`m`, `v`, `vset`, `st2`, `vs`). Bit
  identity is kept by moving the bodies unchanged; the callers rename. This removes at least 14 duplicate bodies in the
  main kernel (section 2) and the two 372-line `00_trig.wat` copies if b4 and b5 import it at build time.
- **One box rule.** `h1_eval_box64` and `h5_eval_box64` become one loop parameterised by the evaluator (a
  `call_indirect` through the tier table, or the loop emitted twice by the build from one template); the node and weight
  tables `H1_GX`/`H1_GW` and L2's Gauss-Legendre table (`c1_table_l2.wat`, n = 4, 5, 6, 8) are one table.
- **Table caching.** HAND-1 caches `cos((2 alpha) k_ax)` in `H1R_CS` and the per-axis sin/cos in `H1_SC_K`/`H1_XK`
  (`h1_fill_sc`, `h1_expand_sc`); WC fills `WCTRIG` (`wc_trig_all`); X2 fills `TRIG2X`. One trig-table service per
  instance (fill once per `k`, keyed) serves all three.
- **Per-instance memory.** Measured (`spike/final/mem.mjs`, node 20, 8 instances and 4 workers each, `step2.log`):
  declared memory costs nothing until a tier writes it. Per instance in one thread: 0.13 MiB RSS at 501 pages, 0.16 at
  525, 0.19 at 1206, 0.16 at 1784, 0.16 at 5788; instantiation 0.3 to 1.9 ms; compile 0.6 to 1.4 ms. Per worker thread:
  7.7 to 8.4 MiB at every size from 16 pages (`b2.wasm`) to 5788, which is the node isolate, not the memory. Touching every
  page commits the declared size (31.5 MiB at 501, 365.4 MiB at 5788, 208 ms to touch). So the 5800-page full kernel costs
  a HAND driver's worker the same as today's 501-page one, as long as the HAND tiers write only their own pages; the cost
  is set by what a tier writes (D-W's two buffers, pages 1785 to 5787, are 250 MiB when filled). A smaller declared memory
  saves no RSS; a shared memory would save only the written pages, and the threads feature is outside the regime
  (`build.sh` validates with `-threads`). What a per-profile build saves is the regime literal, not memory.
- **One translator to the device.** The two `translate.mjs` (L2/HAND inline-PTX and S1X plain-C) do the same job by
  different rules (`f64.nearest` to `cvt.rni` against `rint`). One translator, one rule table, one plant set, run over
  the joined kernel's reachable set per root.
- **GPU-native layouts.** The lanes keep device records "as many as device memory allows" (`SPEC_S1X.md` line 285); L2's
  native lane holds its own memory map (`l2map` in `engine/kernel/gpu/translate.mjs`). The joined kernel's manifest gives
  each tier's region once, and both translators read it from there.

## 6. What was measured

All in `engine/kernel/spike/final/` (7.3 MB), three scheduler jobs (`090814-128fa2` builds, `090829-da5b69` control
gates, `094005-34d155` join, relocation and memory; peak 0.28 GB).

1. **Reproducibility.** A (`wt-hand1d2` src) = `519ce282` = `kernel_read.wasm`; B (`build_h5.sh` set) = `300e3425` =
   `kernel_h5.wasm`; C (local main src) = `3694277f` = `kernel.wasm`. All three byte for byte.
2. **Control, B = `kernel_h5.wasm`.** Every bit line green: HAND1G1 65,536 points 0 differ; HAND5 box64 64, points 16,384,
   special 72, refuse 14, 0 differ; stage A2's plants all PASS; S2 7/8, S1 8/9, S3 6/7, S4 7/8, L1's LG1 all PASS. Every
   red line is a page-count literal (`want 500`, the binary has 501), plus LG5 speed (1,642 ns against a 1,000 ns bar, under
   machine load). That is, the certified HAND-5 binary already fails the S2, S1, S3, S4, L1, HAND-1 and stage A2 regime
   literals today; only `gate_hand5.mjs` is written for 501.
3. **Trial join J: HAND-1 (with read) + HAND-5 + L2** (`c0_beat2.wat`, `c1_table_l2.wat` from `hand1/kernel-lane`, and
   `$HEADL2` in `00_memory.wat`; 501 pages, 163,815 bytes, 0 imports, `a969a3f1f5e8cd21`). It parses and validates at the
   first build. Both forks' gates pass on the joined binary in every bit line: HAND1G1 65,536 / 0 differ; HAND5 box64,
   points, special, refuse 0 differ and HAND5 regime PASS; stage A2 plants PASS; L2G1 trig 8,205, list 44, sigma 1,408,
   point 1,584, fold 836, dir 1,848, rule 21, refuse 11, all PASS. Red only on page literals (L2G4 wants 500 on a 501-page
   module) and LG5 speed.
4. **Relocation trial R: HAND-1 and HAND-5 moved to pages 5788 and 5789** (every `0x1F3xxxx` to `0x169Cxxxx` and
   `0x1F4xxxx` to `0x169Dxxxx` in `d0_hand1.wat` and `e0_hand5.wat`, 105 constants; `(memory 5790 5790)`; 144,471 bytes,
   `26a41d0041b5aadd`). Every bit line identical to the pins: HAND1G1 65,536 / 0 differ, HAND5 box64 64 and points 16,384
   / 0 differ, stage A2 plants PASS. Red only on the regime lines, which check the page count and the pointer literal. So
   relocation is output-neutral for these tiers and the final map's move of HAND to 5788 costs only literals.
5. **Instance memory** (section 5): 0.13 to 0.19 MiB per instance and 7.7 to 8.4 MiB per worker, flat from 16 to 5788
   pages.

No GPU job, no cargo build, no staked read; gate output was filtered to summary lines and no HAND-5 value was printed.

## 7. Tasks, in order

1. Write `tiers.tsv` (tier, fragments, page range, header global, export prefix) from section 4's map, and the manifest
   build (`build.sh --tiers`), committed alone; it must rebuild every fork's current binary byte for byte from its own
   fragment set (the scratch builds A, B, C here are the first three checks).
2. Bank or commit the uncommitted kernel work: GoldWorm step 4 (8 files), D-W `xw6dw.*` (2 files).
3. Join 1: the lanes' forks GW, W, X2, D-W at 5788 pages, by section 4's procedure.
4. Move the pointer and page literals behind `<tier>_in()` and the manifest in every gate (one amendment per tier,
   committed alone).
5. Join 2: L2. Join 3: WC relocated. Join 4: HAND-1 and HAND-5 relocated, after HAND-5's G-DW and G-DWa are recorded.
6. The shared numerics fragment, moved body for body, with every gate rerun.
7. The single box rule and the single Gauss-Legendre table.
8. The single translator, with its plants, rerun on every device tier.
9. Per-profile builds and their certificates; the drivers load the profile they need.
