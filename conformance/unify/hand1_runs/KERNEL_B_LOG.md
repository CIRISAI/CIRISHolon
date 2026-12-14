# HAND-1 kernel lane (stage B: driver, Rust twin, GPU native point, stage 1 script) log

- 2026-12-09: Step B1 (`engine/kernel/SPEC_HAND1_DRIVE.md`) committed alone at f1eeefbb before any code: 8x8x8 equal top boxes (exact depth-3 octree of `[-pi, pi)^3`), adaptive `lorentz::cubature_box` rule (4-pt GL, LIFO stack, zone depth 3..22, `box_tol = tol (2 pi)^3 / 512`), strict ascending index summation `0..511` then division by `(2 pi)^3`, evaluation cap `CAPPED`, Gate G-D1.
- 2026-12-09: Amendment `engine/kernel/SPEC_HAND1_DRIVE_AMEND1.md` committed alone at c6f0a9a1 before any code: replaces lists 2 and 3 with `frame_list` (`list_id = 4`) for Gate G-D1, cost table B4, and stage-1 test B6 per `conformance/unify/HAND1_AMEND3.md`; binds cap `2,000,000,000` evals and `timeout 3000`.
- 2026-12-09: Step B2 (`engine/kernel/hand1_drive.mjs`) reviewed and committed alone at 2a092c3b: verified constants bit-for-bit against SPEC_HAND1_DRIVE.md, smoke-tested on `frame_list` (list 4) field 0 (`re_bits=0x3c878f4b81ed65b6`, `evals=557056`, 1t=1.385s, 4t=0.405s) and field 2 (`re_bits=0x3c5ef6231922f40e`, `evals=557056`, 1t=1.802s, 4t=0.490s), 1t==4t bit-for-bit, `CAPPED` verified at `max_evals=1000`.
- 2026-12-09: Step B3 (`engine/crates/holon-kernel-ref/examples/hand1_drive_ref.rs` + `engine/kernel/gate_hand1_drive.mjs`) committed at e52c3a1b: Gate G-D1 PASS on `frame_list` (list 4, axis 0, q=0.4, tol=4.8e-4, cap=2,000,000,000): Phi `re_bits=0x3c878f4b81ed65b6 im_bits=0x3c56f68d3b2d1fac |E2|=4.086964e-17 evals=557056 boxes=8704 capped=0` (WASM 1t 1.377s / 4t 0.387s, Rust 1t 0.499s / 4t 0.128s, all bit-identical); A_1 `re_bits=0x3c5ef6231922f40e im_bits=0xbc4b175eb5fe958c |E2|=6.713699e-18 evals=557056 boxes=8704 capped=0` (WASM 1t 1.780s / 4t 0.475s, Rust 1t 1.105s / 4t 0.292s, all bit-identical).
- 2026-12-09: Step B4 cost table on `frame_list` (`list_id = 4` ONLY, per `HAND1_AMEND3.md` / `SPEC_HAND1_DRIVE_AMEND1.md`; `axis = 0`, `plants = 0`, `threads = 4`, `max_evals = 2,000,000,000`, `timeout 3000`, `tol = 3e-3 * q^2`):

| list | field | `q` | `tol` | evals | boxes | depth-capped | wall (4t, s) | eval-capped | `|E2|` | `re_bits` | `im_bits` |
|---|---|---|---|---:|---:|---:|---:|---|---:|---|---|
| 4 (`frame_list`) | 0 (`Phi`) | 0.4 | 4.8e-4 | 557,056 | 8,704 | 0 | 0.401 | no | 4.086964e-17 | `0x3c878f4b81ed65b6` | `0x3c56f68d3b2d1fac` |
| 4 (`frame_list`) | 2 (`A_1`) | 0.4 | 4.8e-4 | 557,056 | 8,704 | 0 | 0.483 | no | 6.713699e-18 | `0x3c5ef6231922f40e` | `0xbc4b175eb5fe958c` |
| 4 (`frame_list`) | 0 (`Phi`) | 0.1 | 3e-5 | 6,324,224 | 98,816 | 64 | 3.950 | no | 4.204104e-17 | `0x3c883c29c5e468dd` | `0x3c5e8c9c2e4f69b8` |
| 4 (`frame_list`) | 2 (`A_1`) | 0.1 | 3e-5 | 10,518,528 | 164,352 | 64 | 8.775 | no | 7.608859e-18 | `0x3c618b7a49fa34f7` | `0x3c3d69d48b1467da` |
| 4 (`frame_list`) | 0 (`Phi`) | 0.025 | 1.875e-6 | 26,247,168 | 410,112 | 512 | 16.800 | no | 4.137973e-17 | `0x3c87da91eda8e917` | `0xbc62a375112a2557` |
| 4 (`frame_list`) | 2 (`A_1`) | 0.025 | 1.875e-6 | 32,276,480 | 504,320 | 512 | 28.020 | no | 9.622969e-18 | `0x3c663065f425d992` | `0xbc5e7629bb4396c7` |
- 2026-12-09: Step B5 (`engine/kernel/gpu/hand1_native.cuh`, `hand1_gpu.cu`, `build_hand1.sh`, `gate_hand1_gpu.mjs`) committed at bbf4cc84: built into `gpu/build_hand1` via unmodified `gpu/translate.mjs` and `gpu/l2rt.cuh` (0 shared `gpu/` files changed); regime-i/ii/iii/iv PASS (0 CUDA math API, 0 foreign calls, 0 fma, 0 non-`.rn` f64 ops of 2200, 0 spills); GPU run under `gpu.lock` at 75 C: `65536/65536` main points (0 differ, `secs_kernel=0.0405`), `40/40` special (0 differ), `12/12` refuse (0 differ), `error_flags=0`, `GATE HAND1-GPU PASS`.
- 2026-12-09, the lead session: the agent's step B6 (`engine/kernel/hand1_stage1.sh` and its test output on `frame_list`) is committed as it stood when the line was stopped for the night; the lead session has not rerun it. The GPU certificate of step B5 was not rerun by the lead session: its rerun waited on the card's temperature and was stopped.
- 2026-12-09, the lead session: amendment 3's gate G-H1c at stage 1, run with the lead's runner (`conformance/unify/hand1_runs/stage1_lead.sh`, list 4, 12 threads) on this kernel: 108 integrals on the single frame, the largest `|E2|` is `8.8e-11` of its bar `3e-3 q^2` (`G_H1c_frame_list_lead.txt`). GREEN.
- 2026-12-09: spun down by the research lead's word. Stage A (the integrand on the kernel, bit for bit) and stage B (the driver bit for bit with its Rust twin on 1 and 4 threads; the native GPU form bit for bit at 65,536 points) are done. Stage A2 (the read's pair sum on the kernel) is not started. No integral on `beat_list` or `beat_rev_list` exists.
STAGE B STATUS: DONE (B1 to B5 green; B6 committed unrerun)
- 2026-12-11, the lead session: the second driver (`engine/kernel/hand1_drive2.mjs`, twin `hand1_drive2_ref`), the zone as an exterior and one cube for each of the singular centres (`SPEC_HAND1_DRIVE_AMEND2.md` as amended by `SPEC_HAND1_DRIVE_AMEND3.md`: cubes for the shells, and the reversed beat's nodes with every sign turned). Gate G-D2 (`gate_hand1_drive2.mjs`, output in `G_D2_gate.txt`): GREEN. The centres' tables equal byte for byte in driver and twin, 18 of 18; every node of lists 0, 1 and 4 has `|v| <= 8.9e-16` and the plant (the beat's nodes on the reversed beat) is convicted, 8 of 36 at `|v|` up to `0.999`; driver on 1 and 4 threads and twin on 1 and 4 threads bit for bit on the single frame, `|E2| = 4.1e-17` and `4.7e-18`; the control integral (single frame, link `A_1`, contact term dropped) reads `0.5` by the plain driver and by the cubes at both half-widths, apart by `6.3e-11` and `3.4e-11` at `tol = 4.8e-6`; the origin's cube dropped misses by `5.47e-5`, `11.4 tol`, convicted. No integral on `beat_list` or `beat_rev_list` has been read: the beat appears in the gate only in its centres and nodes.
- 2026-12-11, the lead session, the third driver (`engine/kernel/SPEC_HAND1_DRIVE_AMEND4.md`, `SPEC_HAND1_DRIVE_AMEND5.md`, each committed alone before its code): `hand1_drive3.mjs`, its twin `hand1_drive3_ref` and `gate_hand1_drive3.mjs`. It adds up the difference from `q = 0` (`E2 = I0 + ID`; one kernel call a point for the scalar field, three for a link) as an exterior, a small cube at each singular centre and, at `q <= 0.1`, a shell of octaves about each node. **Gate G-D3: GREEN** (`G_D3_gate.txt`): the twin bit for bit on 1 and 4 threads in 5 cases; the single frame's zero at `4.1e-17` and `4.4e-18`; the control integral from the third, the second and the plain driver within `1.2e-10` at `q = 0.4`, `8.5e-13` at `0.05` and `5.8e-12` at `0.0125`, and within `2.5e-12` at the long tolerance; `--abig 0.24` against `0.3`: `1.7e-19`; plants P-D3 (`718 tol`) and P-D3b (`6.7e6 tol`) convicted. On the beat, blind, at `q = 0.1`: `|E2(third) - E2(second)| = 3.764e-8` for the scalar field and `3.494e-8` for the link `A_2`, each `0.0013 tol`; plant P-D3d convicted at `108 tol`. The beat's `I0` of `A_2` at `1.875e-8`: 2,373,752,832 rule points, 0 capped (forecast `2.6e9`).
- 2026-12-11, the lead session, cost (`DRIVE2_COST.txt`, `DRIVE3_COST.txt`, `DRIVE3_POINTWISE2.txt`). What costs is a set of ridges, lines that run from node to node, the same at every `q`; the second driver's exterior goes as `q^-0.56 tol^-0.44` and stops at its cap at `q <= 0.025`; the third's cost does not grow as `q` falls (361,996,288 points at `q = 0.0125` where the second passes `2e9`). The GPU's native point runs `5.2` to `7.1` million points a second against the kernel's `2.75` to `4.8` million on 16 threads.
- 2026-12-11, the lead session, stage 1 (`stage1_chain.sh`, `stage1_lead.sh`, `stage1_lead3.sh`; which driver takes which integral is amendment 5, section 2). Gate G-H1c at stage 1 with the second driver: GREEN, 108 integrals on the single frame, 0 boxes at the depth cap, largest `|E2|` at `8.81e-11` of its bar; plant P-H6 convicted both ways (`G_H1c_frame_list_d2.txt`, `G_H1c_read_d2.txt`). The integrals on lists 0 and 1 are being taken; their lines are stored and no value of theirs is read until every integral is in.
- 2026-12-11, the lead session, what was seen of stage 1 while the chains ran: a progress check printed the head of one stored line, so one value was seen, `E2[phi, 0.025 e_0]` on `beat_list` at the full tolerance (`re_bits 0x3f8097c6a72f3af2`, about `8.1e-3`); and a process listing showed the beat's `I0` of `A_2`, `re_bits 0x3dc15b46667f343d`, about `3e-11`. Both drivers were gated and committed before either was seen (`dc20ced4`), and nothing was changed after. Every later check counts lines and prints no value.
- 2026-12-12, the lead session, stage 1's long set (`engine/kernel/SPEC_HAND1_DRIVE_AMEND9.md`, committed alone and admitted by the audit; `stage1_long9.sh`). On list 0 the third driver took `trans` at `q = 0.025, 0.0125` (36 lines `OK`) and 2 of the long set's 3 lines at `q = 0.1` (`1.245e9` rule points, 2,553 and 2,657 s on 12 threads on a loaded machine); the third line at `q = 0.1` and two at `q = 0.05` reached `timeout 3000` and printed no line, and the third at `q = 0.05` was stopped by hand at 2,450 s for the hand-over (`stage1_long_limit_reached.txt`, parameters only). Amendment 9 derives the long set's cap and limit from those counts: `q = 0.05`, `1e10` rule points and 9,800 s; `q = 0.1`, 5,400 s. The chain was stopped between lines and the long set handed to `stage1_long9.sh` on lists 0 and 1; the chain takes the rest after it. `stage1_lead3.sh` did not find a link's stored line (its key lacked `id_tol`), so a restarted chain would have taken link lines twice; fixed with the chain stopped, before any restart. Seen in a process listing while planning the hand-over: the beat's `I0` of `A_3` on list 0 (`re_bits 0x3dc15b447f5ea5a1`, about `3e-11`, with its imaginary bits). No line's value was read; every check counts lines.

## 2026-12-11, stage A2: the read inside light's loop on the kernel (the lead session)

`engine/kernel/SPEC_HAND1_READ.md` (committed alone, `09348697`; corrected alone before the fragment's commit). One
build carries both weights: two things read apart (HAND-3's, a 9 by 9 solve) and one line read once a beat
(`HAND2_NOTE.md`'s, a 4 by 4 solve), behind one switch, with the pair's sum as an export of its own.

- **The bit referee** (`holon_kernel_ref::hand1`: `turn_g`, `pair_sum`, `line_sum`, `pol_integrand_read`,
  `Hand1::pair_sum`, `Hand1::eval_read`) agrees with `holon_unify::lorentz3` to `1.1e-14` on 12,288 points at each
  weight and `6.2e-15` on the sums (`A2_REFEREE_CHECK.txt`). `holon_unify` gains `pol_integrand_line`.
- **The gate** (`engine/kernel/gate_hand1_read.mjs`, `pins_hand1_read.json`, `A2_GATE.txt`): **GREEN.** 91,720 calls
  bit for bit, 0 differing, 40 of them not finite on both sides; 24 refusals; 0 imports, 500 pages. HAND-1's own
  gate on the same binary: 65,536 of 65,536, its 4 plants caught.
- **HAND-3's pointwise gates on the kernel:** G-R1 `1.8e-15` at both weights against a bar of `1e-13`; G-R2
  `2.8e-15` and `6.3e-16` against `1e-12`; G-R3 `8.0e-15` and `1.6e-14` against `1e-9`.
- **Plants, each convicted:** P-R1 `0.171` and `0.086` (bar `1e-3`); P-R1b `9.6e-3` and `4.1e-3` (bar `1e-4`); P-R2
  `3.72` and `1.96` (bar `1e-2`); P-R2b `0.589` and `0.319`, 17 of 20 points over `1e-4`; P-R3 `3.77` and `7.04`
  (bar `1e-2`); P-A2, one bit of one pin, 1 differing. Each plant bit changes 226 to 240 of 240 points.
- **The binary** is `engine/kernel/kernel_read.wasm` (`sha256 519ce282..`). `kernel.wasm` (`3694277f..`) keeps the
  bytes stage 1 is being read on.
- **Rates on one thread, with the stage-1 chains running beside (the package at 97 C, clocks at 2.45 GHz):**
  HAND-1's point 145 to 150 thousand a second for the scalar field and 87 for a link, the same on both binaries.
  With the read as first built (`35c6e6f5..`): the pair's weight 42 and 34, the line's 86 and 59. With the solve
  and the two arrays on walking pointers, the same operations in the same order and the gate green again on
  91,720 calls: the pair's weight 78 to 117 and 56 to 63, the line's 142 and 96. The line's weight costs nothing
  that these timings resolve.

- **Gate G-D4 (the fourth driver), 2026-12-11: GREEN, 19 PASS, 0 FAIL** (`G_D4_gate.txt`). Without `--read` the
  fourth driver prints the third's line; on the beat its difference from the third driver's E2 is at most
  `2.5e-17`, `0.0000` of the tolerance, with the same counts of points.

- **Gate G-D5 (the fifth driver), 2026-12-11: GREEN, 9 PASS, 0 FAIL** (`G_D5_gate.txt`), under amendment 8's
  bar. With `--part all` the fifth driver prints the fourth's line. The exterior and the near part are each the
  same on every bit pattern and count between the driver on 1 thread, on 4 threads and the twin. The two parts
  add to the whole within `2.08e-17` and `1.26e-16` of `|ext| + |near|` (bar `7.11e-15`), with counts that add
  exactly; the exterior takes 11,304,960 of 16,605,184 rule points for the scalar field and 88,571,904 of
  132,341,760 for a link. Plant P-D5 (a shell left out of the near part) misses by `3.10e-1` and is convicted.

No integral over the zone has been taken for a stake with the read on.
