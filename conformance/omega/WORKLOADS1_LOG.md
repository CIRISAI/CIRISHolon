# WORKLOADS-1 Log

- 2026-12-09 | step 1 | (read-only) | Read `subagent_rules.md`, `CLAUDE.md`, `Drive.lean`, `PRIOR_ART.md`, `DIAL_FIRST.md`, `SPEC_S1X.md`, `Audit/prereg_audit.py`; surveyed all 6 candidates across `kernel/ripples-lanes`, `kernel/lane-w`, `omega/ripples-reads`, `omega/array-drive1-run`, `omega/drift2-run-fix`, `unify/price-form2-run`, `holon-gpu`, `holon-render`, `holon-mesh`. Disk free: 38 GB. GPU: idle 69 C.
- 2026-12-09 | step 2 | `ee9ffd51` | Draft `conformance/omega/WORKLOADS1_STAKE.md` committed alone (`prereg_audit.py --survey` ADMITTED). Launching blind adversarial review.
- 2026-12-09 | step 3 | `23b98ac0` | Blind adversarial review committed alone (`WORKLOADS1_STAKE_REVIEW.md`, verdict FREEZE AFTER FIXES: B1-B6, M1-M10, m1-m5).
- 2026-12-09 | step 3b | `1fc24825` | All review fixes applied in one pass; `WORKLOADS1_STAKE.md` frozen alone (`prereg_audit.py` ADMITTED).
- 2026-12-09 | step 4 | `8bb2d67e`, `15fdb95a` | Built and committed CUDA harnesses (`S1`, `S2`, `S3_XG6`, `S4b`) and Rust examples (`S3_FOLD/VEC`, `S4a`, `S5`, `S6a/b/c`).
- 2026-12-09 | step 5a | (CPU runs) | `S4a` (n=512, 4096 + P7), `S6c` (`32x32` `28.8 %`, `128x128` `19.1 %` + P6 convicted), `S5` (`water12_2d` `s_slow=89.3 %` + P5 convicted `5.02x`, `water192_3d` `s_slow=99.6 %`, `3body=99.1 %`). All E-core pinned, `w/c <= 1.0008`.
- 2026-12-09 | step 5b | `5ea796b6` | `S1` ran 6 attempts at 65-70 C (`diffs=0`, P1 `15.4x`, P2 `64 diffs`, `s_halo=0.14 %` wall / `1.11 %` ex-ckpt at n=256, `s_ckpt=87.2 %`); laptop GPU asserted `0x24` SW cap on every hold; committed `WORKLOADS1_AMEND1.md` alone (`prereg_audit.py` ADMITTED) updating G4 to `timed1`.
- 2026-12-09 | step 5c | (GPU `timed1` runs) | `S2` (63 C: `s_rec=20.72 %` C=16, `23.17 %` C=64, `0` diffs; P3 `+1,411` cyc `1.67x`); `S3_XG6` (`0.03 %` host RT, `49.1-93.6 %` SM starvation on split); `S4b` (`n=512`, `0` bit diffs vs CPU, `c_sep=1.07` at `f=1.00`, P7 convicted); `S3_FOLD` (`12.7-41.8 %`), `S3_VEC` (`dot 4.5-33.5 %`, `axpy synced 32.4-57.4 %`, `async 2.8-9.8 %`), `S6a` (`35.3-38.7 %`, `0` diffs), `S6b` (`27.9-35.2 %`, `0` diffs) at 66 C.
- 2026-12-09 | step 6 | (results commit next) | Wrote `conformance/omega/WORKLOADS1_RESULTS.md`. `S1` `n=256` fired `B-LOW`, so no `SPEC_S1X` halo amendment drafted.

LINE STATUS: DONE
