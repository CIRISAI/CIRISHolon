# HAND-1 kernel lane (stage A, CPU bit-for-bit) log

- 2026-12-09: Step 1 (SPEC_HAND1.md) committed alone at cccab89f: page 499 (0x1F30000..0x1F3FFFF), memory line becomes (memory (export "memory") 500 500), 6 exports, 5 lists, 4 fields, 4 plant bits (P-H2/P-H3/P-H4/P-H8), binding operation order.
- 2026-12-09: Step 2 (hand1.rs bit referee) committed at 81ee5a59: holon-kernel-ref/src/hand1.rs + pub mod hand1 in lib.rs, using loop1::sincos and beat2::atan2_k only; release build green (34s via grace-sched, 0 warnings in hand1.rs).
- 2026-12-09: Step 3 (referee vs pol_integrand_l check, check_hand1_ref.rs) committed at 54e84d48: 81,920 pts (5 lists x 4 fields x 4,096 pts across q in {0.4, 0.0125} e_a), 0 over 1e-10 bar, max_rel_comp=2.824477e-13 (max_rel_norm=1.637104e-13, worst triple_list A2); 4 plants x 120 combos max_rel_comp=1.058796e-14; PASS.
- 2026-12-09: Step 4 (d0_hand1.wat + 00_memory.wat 500 pages + kernel.wasm) committed at bca278bc: build.sh green (size_bytes=145443, imports=0, memory.grow=0, sha256=c59c926393d44c3177d5092b00056e359d69dac5d04629823a2111b75f879742, validated without simd/bulk-memory/threads/reference-types).
- 2026-12-09: Step 5 (gate_hand1.mjs + pin_hand1.rs + pins_hand1.json + pins_hand1.sha256) committed at 5699b2aa: pins_hand1.json sha256=2d9f32b9110ba00de1a7984e98e14315b928d77869ac80dee6761bd01576f3f5; gate_hand1.mjs PASS: 65536/65536 main pts (0 differ), 40/40 special pts (0 differ), 12/12 refuse (0 differ), imports=0, pages=500->500.
- 2026-12-09: Step 6 (plants_hand1.sh) committed at 79863606: P-H2 (0x1) CAUGHT 0 diff vs planted / 90 diff vs unplanted; P-H3 (0x2) CAUGHT 0 / 24; P-H4 (0x4) CAUGHT 0 / 90; P-H8 (0x8) CAUGHT 0 / 96; pins_hand1.sha256 OK, imports=0, memory.grow=0, pages=500->500; PASS.
- 2026-12-09: Step 7 (existing CPU gates on 500-page kernel.wasm, zero existing gates edited; all earlier pins*.sha256 non-wasm lines OK):
  - gate.mjs: RED (RC=1) — K1..K5,K7,X1,X2 PASS (8/9); K6 FAIL memory pages before=500 after=500, want 499
  - gate1r.mjs: RED (RC=1) — R1..R5 PASS (5/6); R6 FAIL memory is 500 pages, want 499
  - gate2.mjs: RED (RC=1) — G1..G7 PASS (7/8); G8 FAIL memory pages before=500 after=500, want 499
  - gate3.mjs: RED (RC=1) — J1..J6,Y1,Y2 PASS (8/9); J7 FAIL memory pages before=500 after=500, want 499
  - gate3n.mjs: RED (RC=1) — N1..N6 PASS (6/7); N7 FAIL memory pages before=500 after=500, want 499
  - gate3p.mjs: RED (RC=1) — Q1..Q4,Q6 PASS (5/7); Q5 FAIL fine/coarse m2[0]=1.102170133311396 (already red as recorded in L2J_RESULTS.md); Q7 FAIL memory pages before=500 after=500, want 499
  - gate4.mjs: RED (RC=1) — A1..A7 PASS (7/8); A8 FAIL memory pages before=500 after=500, want 499
  - gatel1.mjs --no-speed: RED (RC=1) — LG1 PASS (trig,point,special,corner,tests,base,base2,refuse), LG8 PASS; LG4 FAIL imports 0, memory 500 -> 500 pages, want 499
  - gatel2.mjs: RED (RC=1) — GATE L2G1 PASS (13,957 calls: trig 8205, list 44, sigma 1408, point 1584, fold 836, dir 1848, rule 21, refuse 11; 0 differ); L2G4 FAIL imports 0, pages 500 before, 500 after
  - gatel2j.mjs --threads 4: RED (RC=1) — GATE LJ1 PASS (11,857 calls: rule2 244, old 37, point2 868, dir2 10452, cal 246, refuse2 10; 0 differ), GATE LJ2a PASS, GATE LJ5 PASS (3424 dirs), LJ3b PASS; LJ6 FAIL imports 0, 499 pages before and after: FAIL
LINE STATUS: BLOCKED: Deliverables 1-6 are complete and green (65,536/65,536 bit-equal, 4/4 plants caught) and every functional/bit check in all 10 existing kernel.wasm CPU gates passes, but every existing gate hardcodes 499 pages against SPEC_HAND1.md's (memory 500 500) and existing gates cannot be edited under the rules.
