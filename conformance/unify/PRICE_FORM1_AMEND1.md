# PRICE-FORM-1 amendment 1 (2026-12-06, committed alone, before any code or run of the stake)

The stake was frozen (0861b58b) while the reviewer's second pass (`open2/price_review/PRICE_FORM1_REVIEW2.md`)
was still landing. That pass's M-B1 and M-B3 are already in the frozen text. This amendment applies the rest,
and corrects one number in the session lead's disclosure. Nothing of level 5, FP, FP-dir or G-CAL has been
written or run; no census level-2 value for any world other than P, d6, d7, d9 has been read.

## 1. The level-1 error, stated (review B4), and a correction to the disclosure

The session lead's disclosure implied P's level-1 value agrees with its level 2 to the digits shown (`0.02047`).
It does not. P's level-1 census line, read now for P alone: `X = 0.0202300` on all three axes, against level 2's
`0.0204696`. So the level-1 error is stated as **`e_1 = 2.4e-4`** (P's own level-1-to-2 change).

Consequences, by the stake's own rule (`|r_L1| - (sum |c|) e_1 > 5b`):
- **E1** stays decided at level 1: `5b = 4.4e-4` is exceeded for any `e_1` below `5.2e-4`. Reported row, earns nothing.
- **S-ADD's SURVIVES is NOT excluded at freeze.** The frozen note (line 164) mixed level-1 inputs (`0x01`, `0x40`)
  with level-2 values. With `e_1 = 2.4e-4` on each of the two level-1 inputs, the d9 residual `+4.75e-4` is
  within `2 e_1 = 4.8e-4` of zero. The note is withdrawn; S-ADD's branches are read at level 2 as staked.
- **PAIRS-NULL is not excluded at freeze** (review S-1 needs `e_1` below about `7e-5`). R2 stands as written.

## 2. Aitken with three levels can understate its error (review M-B2)

Both fixes, stated before the run:
- **(a)** The extrapolation term of `E` becomes `2 max(|d45|, |d45| q/(1-q))`, never below twice the last step.
  It is a heuristic bound and is called that.
- **(b)** **Level 6** (`m = 21`, `ng 6`; 418,176 directions x 468 radial points = `195,706,368` points), staked
  as conditional: it runs if level 5 reads CONVERGES-TO-32/9 or CONVERGES-ELSEWHERE with `delta` or `delta4`
  within `2E` of an edge. Then Aitken on (4, 5, 6) must agree with Aitken on (3, 4, 5) within `E`; if not, the
  result is NOT-PINNED. Level 6 runs after census stage 2 (peak about 15.7 GB).
- G-CAL stays as frozen, necessary and not sufficient.

## 3. Plants on the branch code (review M-F2)

Synthetic triples `(I3, I4, I5)` and `D_FP` fed to the branch code:
- **M7** exact geometric triple, `q = 0.54`, `D_FP = 0`: must read CONVERGES-TO-32/9 with `I_inf = I*` to `1e-12`.
- **M8** `q = 1/8`, `|D_FP| = 1.45e-4`: must read NOT-PINNED.
- **M9** `q = 1.1`: must read NOT-PINNED.
- **M10** `q = 1/8`, `D_FP = 0`: must read CONVERGES-ELSEWHERE.
G-AX5 reuses the census's plant 11 (`X_1` raised by `2e-7`).

## 4. Wording (review M-F4)

- CONVERGES-TO-32/9 reports "route R's three-level extrapolation lies within its heuristic bound of 32/9 and off
  level 4". The second instrument's quoted values are not called a bracket.
- CONVERGES-ELSEWHERE reports `A_inf` and `E` as "route R's extrapolated value", not "the number our cut pays".
- The hypothesis, stated exactly: every cut has five bits and three frames (census W3a); what is specific to the
  frame's own cut P is **five places per frame, one per bit**, over three frames, so `2^5/3^2`. The main test reads
  P alone; it does not test why finer cuts pay less.
- Level 5 shares no output with the census; no cross-check from it is expected.
