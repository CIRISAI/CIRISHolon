# BARRINGTON line log

| date | step | commit | result |
|---|---|---|---|
| 2026-12-08 | BARRINGTON-2 stake fixed (8 MUST FIX + 5 SHOULD FIX) and FROZEN alone | `ac950742` | 0 hedge words, 8 gates G0–G7, 8 gate plants + 3 line plants, Arm E (`g=pi/4`) + Arm S (`6` couplings `{0.01,0.02,0.05,0.1,0.2,0.5}`) |
| 2026-12-08 | BARRINGTON-2 built (Tier B2 WASM `15,451` B, `0` imports + Rust referee), gated, planted, read, results written | `c8f7505d` | G0–G7 GREEN (`19/19` WASM=Rust digests, `0` diff bits), `11/11` plants CONVICTED; `C1=(C1-EXACT, C1-S-BAR)`, `C2=(C2-PERFECT, C2-S-ENTANGLING)`, `C3=(C3-UNIVERSAL, C3-S-UNIVERSAL)`, `C4=(C4-EXACT, C4-S-BAR)` (`16/16` d=2, `256/256` d=3 exact) |
| 2026-12-08 | BARRINGTON-3 stake fixed (7 MUST FIX + 7 SHOULD FIX from `0f2de316`) and FROZEN alone | `b890ec69` | 0 hedge words, 7 gates G0–G6, 7 gate plants + 3 line plants; S1 ballistic+cage, S2 1D CQCA (`T*H`, `u4\|+>_1` `CZ`, `S_4=81/256`), S3 3-particle 16-layer `NAND` (`46,656` states); B2-BRIDGE queued next per lead update |
