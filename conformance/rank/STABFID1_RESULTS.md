# STABFID-1 — Exact Certified Stabilizer Fidelity Results (Hail Mary #3, `CAMPAIGNS.md` #3)

*Recorded 2026-11-28 on branch `stabfid1/hail-mary-3`.*
- **Preregistration:** `conformance/rank/STABFID1_PREREG.md` (`6833f5a`, `ADMITTED`).
- **Instrument:** `engine/crates/holon/src/bin/stabfid1.rs` (exact `i128` Gaussian-integer FWHT kernel over `100%` of `STAB_n`, zero floating-point error, total wall **`0.19 s`**).
- **Raw log:** `conformance/rank/stabfid1_raw.jsonl`.

---

## 1. Scorecard (All Stakes MET)

| Stake | Verdict | Measurement |
|---|---|---|
| **SF-1 — Exact stabilizer cardinality (`n = 1..5`)** | **MET** | `EXACT`: `6`, `60`, `1,080`, `36,720`, `2,423,520`. |
| **P-CLIFF-INV (Clifford invariance plant)** | **MET** | Clifford-rotated `\|CCZ⟩` (`H(0), S(1), CX(0,2), H(2)`) recovered exact **`9/16`**. |
| **SF-2 — Exact CCZ-hypergraph fidelity (`n = 3, 4, 5`)** | **MET** | `0/13` violations of proven lower bound `F_stab >= 2^{-τ(H)}`; **`10/13`** strictly exceed `2^{-τ(H)}` (`K_4^(3)`: `9/16` vs `1/4`; `K_5^(3)`: `1/2` vs `1/8`; `C_5^(3)`: `1/2` vs `1/4`), while `n5_2edge_ov1`, `n5_3edge_star`, and `n5_3edge_path` attain `EXACT` equality `1/2 = 2^{-1}`. |
| **SF-3 — Certified shard invariance (`n = 5`, `2,423,520` states)** | **MET** | Bit-identical exact rational maxima across `S = 1, 4, 8` shards (`K_5^(3) = 1/2`). |

---

## 2. Exact Table (`100%` of `STAB_n`, `0.014–0.026 s` per `n = 5` state)

| Hypergraph | `n` | Edges | `τ(H)` | Exact `F_stab` | `2^{-τ(H)}` | Ratio `F_stab / 2^{-τ}` | Wall (s) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `n3_CCZ` | 3 | 1 | 1 | `9/16` | `1/2` | `1.125×` | 0.0003 |
| `n4_1edge` | 4 | 1 | 1 | `9/16` | `1/2` | `1.125×` | 0.0006 |
| `n4_2edge` | 4 | 2 | 1 | `9/16` | `1/2` | `1.125×` | 0.0005 |
| `n4_3edge` | 4 | 3 | 1 | `9/16` | `1/2` | `1.125×` | 0.0006 |
| `n4_K4_3` | 4 | 4 | 2 | `9/16` | `1/4` | **`2.250×`** | 0.0004 |
| `n5_1edge` | 5 | 1 | 1 | `9/16` | `1/2` | `1.125×` | 0.0138 |
| `n5_2edge_ov2` | 5 | 2 | 1 | `9/16` | `1/2` | `1.125×` | 0.0143 |
| `n5_2edge_ov1` | 5 | 2 | 1 | `1/2` | `1/2` | `1.000×` | 0.0140 |
| `n5_3edge_star` | 5 | 3 | 1 | `1/2` | `1/2` | `1.000×` | 0.0162 |
| `n5_3edge_path` | 5 | 3 | 1 | `1/2` | `1/2` | `1.000×` | 0.0143 |
| `n5_K4_disj` | 5 | 4 | 2 | `9/16` | `1/4` | **`2.250×`** | 0.0148 |
| `n5_C5_3` | 5 | 5 | 2 | `1/2` | `1/4` | **`2.000×`** | 0.0261 |
| `n5_K5_3` | 5 | 10 | 3 | `1/2` | `1/8` | **`4.000×`** | 0.0235 |

## 3. Immediate Unlock (`n = 6` & `n = 8` Frontier)
Because the exact `i128` FWHT kernel scans all `2,423,520` stabilizer states at `n = 5` in **`14 ms`** on 8 cores (~`1.7 × 10⁸` stabilizer states/sec), **all `315,057,600` stabilizer states at `n = 6` run in ~`1.8 seconds` on CPU**, putting exhaustive certified `n = 6` Clifford magic-state alignment (`CAMPAIGNS.md` #3) immediately in reach without a GPU.
