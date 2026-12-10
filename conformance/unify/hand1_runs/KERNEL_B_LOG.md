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
