# ONE-READ-1 results: lane R (floor 4)

Staked read of ONE-READ-1 (`ONE_READ1_STAKE.md`, amended by `ONE_READ1_AMEND1.md` to `ONE_READ1_AMEND5.md` and `ONE_READ1_RULING_LOGS.md`) on lane R's certified WebAssembly kernel, replayed bit for bit on lane R's referee (`ApiR`, kernel mode). Outputs committed at `08204c7e` (`conformance/omega/one_read1/tier_R.txt` and `conformance/omega/one_read1/tier_R.json`); every number below is taken from those two files.

## Finding

**Every lane R gate and every floor 4 class-sweep point passes on the certified kernel: `G4` PASS, `G4-op` PASS, `G6 (d)` PASS, and section 7's floor 4 sweep holds rank one on three copies at `16` of `16` points (`1,296` of `1,296` modes at every point).**

- **Regime:** `L = 12` (`n = 4L = 48`), V-C, place `0`, `1,296` modes off the cone, certified WebAssembly kernel `7a6214de8c4accbfddfb90930a930ce4e3977d5f864faac030c981bd49f1cf6c` (SPEC_S1X amendment 5's letter (a) at `a6237fef`; lane R certified letter (a) at `7123266b`), replayed on `ApiR` (kernel mode).
- **Calls:** `3,564` sessions (`73,882` calls per session), `263,315,448` calls total, `0` refused, `0` returns differing from `ApiR` in any bit.
- **G4 (`sxr_read`, `d = +3`, diagonal axis, `h = 2/512`):** `(Gamma, 0, 0)` on `1,296` of `1,296` modes; read class `0` carries `Gamma_1` in `[0.1194707120, 0.1194707120]`, at most `1.196637e-8` from the banked `1.194707e-1` (bar `5e-8` absolute); untouched classes at most `4.578521e-13` against zero bar `z_R = 1.364242e-11` (`0.03356091027` of `z_R`; `1.292272230` of the referee's bare `3.543e-13`). **PASS.**
- **G4-op (`sxr_kread`, `kraus(P_on s_n, 2 exp(-h) - 1)`):** `(Gamma, 0, 0)` on `1,296` of `1,296` modes; `Gamma_1` in `[0.1194707120, 0.1194707120]`; `|op - instrument|` at most `9.094114e-14` against `e_first` at most `7.750533e-11`, largest ratio `0.001173353418` (bar `<= 1`); within `e_first + 5e-8` of banked `1.194707e-1` (`bankedOk = true`); untouched classes at most `3.972851e-13` (`tier_R.json`: `zmax = 3.9728512157027025e-13`) against `z_R = 1.364242e-11`. **PASS.**
- **G6 (d):** untouched classes at most `4.578521e-13` against `z_R = 1.364242e-11`. **PASS.**
- **Section 7, floor 4 class sweep (`4` axes x `4` widths at `L = 12`, place `0`, `d = +3`):** **PASS** at `16` of `16` points. Class `0` is alone above `z_R` on `1,296` of `1,296` modes at every point (`|Gamma|` from `0.1024190067` to `0.1248818959`), and classes `1` and `2` are alone above `z_R` on `0` of `1,296` modes. Zero bars `z_R = 5 n eps / h` (`n = 48`, `eps = 2^-52`) run from `1.705303e-12` (`h = 16/512`) to `2.728484e-11` (`h = 1/512`), and the two untouched classes sit at most `9.208431e-13` (`h = 1/512`) down to `5.856070e-14` (`h = 16/512`), at most `0.03434` of `z_R` at every point.
- **Section 8, campaign 131 (reported; no outcome staked):**
  - **(i) Width ramp (`eta` in `{0.1, 0.5}`, `T_b = 512`, `h = 2/512`, diagonal axis, `d = +3`):** class `0` `|Gamma|` is `[0.1261535567, 0.1261535567]` at `eta = 0.1` and `[0.1528479116, 0.1528479116]` at `eta = 0.5`, alone above `z_R` on `1,296` of `1,296` modes; classes `1` and `2` stay at most `4.580707e-13` (`eta = 0.1`) and `4.587326e-13` (`eta = 0.5`), alone on `0`.
  - **(ii) Turned axis and control (`eps` in `{0.001, 0.01}` about `(1, -1, 0)/sqrt 2`; control `eps = 0.01` about `(1, 1, -2)/sqrt 6`):** **NOT READ** (`unbuilt`; read only on SPEC_S1X amendment 6's letter's kernel, whose letter is not committed, and `ApiR::sxr_axis` is not on this branch).
  - **(iii) Plane speed (`d` in `{0, 2}`, `L = 12`, V-C, place `0`, diagonal axis, `h = 2/512`):** at both `d = 0` and `d = 2`, read class `0` `|Gamma|` lies in `[0.1143248876, 0.1162401405]`, alone above `z_R` on `1,296` of `1,296` modes; classes `1` and `2` stay at most `4.588362e-13`, alone on `0`.

## Branch status

- **Lane R rows printed here:** `G4` **PASS**, `G4-op` **PASS**, `G6 (d)` **PASS**, Section 7 floor 4 sweep **PASS** (`16` of `16` points), Section 8 (i) and (iii) **reported** (no outcome staked), Section 8 (ii) **NOT READ** (`unbuilt`).
- **Stake section 10 branch (`NOT-READ`, `SPLIT`, `FAULT`, `CLASS-BROKEN`, `ONE`):** not closed by lane R alone. Under `ONE_READ1_AMEND5.md` item 6, section 10's branch is read once after every tier's letter is in (WC, TS, and lane R). On lane R's rows bound to SPEC_S1X amendment 5's letter, no gate is red and no replay or refusal stop fired (`FAULT` does not fire on lane R). Campaign 131 (ii) waits on SPEC_S1X amendment 6's letter.

## Provenance and call verification

- **Mode:** `STAKED`
- **Engine:** `kernel, replayed on ApiR (kernel mode)`
- **Lead word:** `lane R certified: letter (a) at 7123266b; SPEC_S1X amendment 5 letter (a) at a6237fef; ONE_READ1_AMEND5.md item 6`
- **Kernel sha256:** `7a6214de8c4accbfddfb90930a930ce4e3977d5f864faac030c981bd49f1cf6c` (bound: amendment 5's letter `7a6214de8c4accbfddfb90930a930ce4e3977d5f864faac030c981bd49f1cf6c`; amendment 6's letter not committed, `ONE_READ1_AMEND5.md` item 3)
- **Committed outputs (commit `08204c7e`):**
  - `conformance/omega/one_read1/tier_R.txt` (`sha256 a4e26dcf40ff824043ef6ec0a17499cdcd584cd0a0f41e03d66c2b713eb96054`)
  - `conformance/omega/one_read1/tier_R.json` (`sha256 3fa9a1a1daf83ff29484e60dc1ccf65d1241146bd8f3475f539424ae3d68fedf`)
- **Call logs:** `3,564` sessions (`162` sessions per read across `22` reads: `g4`, `g4op`, `16` section 7 points, `c131i_0.1`, `c131i_0.5`, `c131iii_0`, `c131iii_2`), `73,882` calls per session, `263,315,448` calls total, `0` refused, `0` returns differing from `ApiR` in any bit; every session's uncompressed call-log `sha256` and call count are committed in `tier_R.json` (`ONE_READ1_RULING_LOGS.md`).

## Gates: G4, G4-op, and G6 (d)

Base point: `L = 12`, V-C, place `0`, `d = 3`, axis `(0.577350, 0.577350, 0.577350)` (`(1, 1, 1)/sqrt 3`), `h = 2/512`, all `1,296` modes off the cone, read class `0`.

| row | measured (`tier_R.txt` / `tier_R.json`) | bar and citation | verdict |
|---|---|---|---|
| **G4** (`sxr_read`, Channel::A) | `(Gamma, 0, 0)` on `1296` of `1296` modes; `Gamma_1` in `[0.1194707120, 0.1194707120]` (`[0.11947071196565413, 0.11947071196637186]`); `\|Gamma_1 - 1.194707e-1\|` at most `1.196637e-8`; untouched classes at most `4.578521e-13` (ratio to `z_R`: `0.03356091027`; ratio to `3.543e-13`: `1.292272230`) | `ONE_READ1_STAKE.md` section 6, G4: `(Gamma, 0, 0)` on `1296` of `1296` modes; `Gamma_1 = 1.194707e-1` within `5e-8` absolute; `ONE_READ1_AMEND3.md`: on the kernel, `\|Gamma\| <= z_R = 5 n eps / h = 1.364242e-11` (`n = 4L = 48`, `eps = 2^-52`) | **PASS** |
| **G4-op** (`sxr_kread`, `kraus`) | `(Gamma, 0, 0)` on `1296` of `1296` modes; `Gamma_1` in `[0.1194707120, 0.1194707120]` (`[0.11947071196569854, 0.11947071196642459]`); `\|op - instrument\|` at most `9.094114e-14`; `e_first` at most `7.750533e-11`; largest ratio `\|op - instrument\| / e_first = 0.001173353418`; `bankedOk = true`; untouched classes at most `3.972851e-13` (`tier_R.json`: `zmax = 3.9728512157027025e-13`) | `ONE_READ1_AMEND2.md` (d2): `G4-op` `Gamma_1` against the instrument's within `e_first = (4 e_G(h/2) + e_G(h)) / h`, against the banked `1.194707e-1` within `e_first + 5e-8`; the count `(Gamma, 0, 0)` as G4 (`z_R = 1.364242e-11`) | **PASS** |
| **G6 (d)** | untouched classes at most `4.578521e-13` against `1.364242e-11` | `ONE_READ1_STAKE.md` section 6, G6 (d): the two untouched classes of floor 4 (T1, T2) at the record's read, at most `3.543e-13`; on the kernel `z_R` (`ONE_READ1_AMEND3.md`) | **PASS** |

Per `ONE_READ1_AMEND2.md` (d1) and `ONE_READ1_AMEND4.md` item 4, `G4` through `sxr_read` (Channel::A) is the instrument order and holds by construction; the evidence for one read on floor 4 at `L = 12` is `G0 (iii)` at `L = 12` (on the referee), `G4-op` (above, `|op - instrument| / e_first <= 0.001173353418`), and SPEC_S1X amendment 5's `XK6`.

## Section 7: floor 4's class sweep

Bar (`ONE_READ1_STAKE.md` section 7; `ONE_READ1_AMEND3.md`): four axes x four widths at `L = 12`, V-C, place `0`, `d = +3`; rank one on three copies (MOVING-READ-1 T1, T2), read by G6 (d)'s kernel zero bar `z_R = 5 n eps / h` (`n = 48`, `eps = 2^-52`) at each point, requiring `(Gamma, 0, 0)` on `1,296` of `1,296` modes.

| axis | `h` | class 0 `\|Gamma\|` (alone above `z_R`) | class 1 `\|Gamma\|` (alone) | class 2 `\|Gamma\|` (alone) | zero bar `z_R` | verdict |
|---|---|---|---|---|---|---|
| `(0.577350, 0.577350, 0.577350)` | `1/512` | `[0.1197060080, 0.1197060080]` (`1296`) | `[3.617144e-19, 9.202070e-13]` (`0`) | `[1.808572e-19, 9.208431e-13]` (`0`) | `2.728484e-11` | **PASS** |
| `(0.577350, 0.577350, 0.577350)` | `2/512` | `[0.1194707120, 0.1194707120]` (`1296`) | `[0, 4.578521e-13]` (`0`) | `[3.466430e-19, 4.575966e-13]` (`0`) | `1.364242e-11` | **PASS** |
| `(0.577350, 0.577350, 0.577350)` | `4/512` | `[0.1186545507, 0.1186545507]` (`1296`) | `[0, 2.300375e-13]` (`0`) | `[6.292324e-19, 2.296733e-13]` (`0`) | `6.821210e-12` | **PASS** |
| `(0.577350, 0.577350, 0.577350)` | `16/512` | `[0.1082100303, 0.1082100303]` (`1296`) | `[0, 5.856070e-14]` (`0`) | `[1.493014e-18, 5.763452e-14]` (`0`) | `1.705303e-12` | **PASS** |
| `(0.000000, 0.000000, 1.000000)` | `1/512` | `[0.1093632360, 0.1248818959]` (`1296`) | `[3.617144e-19, 9.202070e-13]` (`0`) | `[1.808572e-19, 9.208431e-13]` (`0`) | `2.728484e-11` | **PASS** |
| `(0.000000, 0.000000, 1.000000)` | `2/512` | `[0.1093217060, 0.1245595974]` (`1296`) | `[0, 4.578521e-13]` (`0`) | `[3.466430e-19, 4.575980e-13]` (`0`) | `1.364242e-11` | **PASS** |
| `(0.000000, 0.000000, 1.000000)` | `4/512` | `[0.1091148354, 0.1234618913]` (`1296`) | `[0, 2.300375e-13]` (`0`) | `[3.025590e-18, 2.296733e-13]` (`0`) | `6.821210e-12` | **PASS** |
| `(0.000000, 0.000000, 1.000000)` | `16/512` | `[0.1024190067, 0.1111963586]` (`1296`) | `[0, 5.856020e-14]` (`0`) | `[1.404469e-18, 5.763583e-14]` (`0`) | `1.705303e-12` | **PASS** |
| `(0.707107, 0.707107, 0.000000)` | `1/512` | `[0.1171191733, 0.1248818959]` (`1296`) | `[3.617144e-19, 9.202070e-13]` (`0`) | `[1.808572e-19, 9.208431e-13]` (`0`) | `2.728484e-11` | **PASS** |
| `(0.707107, 0.707107, 0.000000)` | `2/512` | `[0.1169298287, 0.1245595974]` (`1296`) | `[0, 4.578521e-13]` (`0`) | `[3.466430e-19, 4.575966e-13]` (`0`) | `1.364242e-11` | **PASS** |
| `(0.707107, 0.707107, 0.000000)` | `4/512` | `[0.1162602181, 0.1234618913]` (`1296`) | `[0, 2.300395e-13]` (`0`) | `[3.025590e-18, 2.296733e-13]` (`0`) | `6.821210e-12` | **PASS** |
| `(0.707107, 0.707107, 0.000000)` | `16/512` | `[0.1067398559, 0.1111963586]` (`1296`) | `[0, 5.856018e-14]` (`0`) | `[1.404469e-18, 5.763521e-14]` (`0`) | `1.705303e-12` | **PASS** |
| `(0.333333, 0.666667, 0.666667)` | `1/512` | `[0.1179813683, 0.1231562751]` (`1296`) | `[3.617144e-19, 9.202070e-13]` (`0`) | `[1.808572e-19, 9.208431e-13]` (`0`) | `2.728484e-11` | **PASS** |
| `(0.333333, 0.666667, 0.666667)` | `2/512` | `[0.1177765237, 0.1228622562]` (`1296`) | `[0, 4.578521e-13]` (`0`) | `[3.466430e-19, 4.575980e-13]` (`0`) | `1.364242e-11` | **PASS** |
| `(0.333333, 0.666667, 0.666667)` | `4/512` | `[0.1170576350, 0.1218566861]` (`1296`) | `[0, 2.300375e-13]` (`0`) | `[6.292324e-19, 2.296733e-13]` (`0`) | `6.821210e-12` | **PASS** |
| `(0.333333, 0.666667, 0.666667)` | `16/512` | `[0.1072282299, 0.1101940382]` (`1296`) | `[0, 5.856020e-14]` (`0`) | `[1.404469e-18, 5.763452e-14]` (`0`) | `1.705303e-12` | **PASS** |

Across all `16` points, the untouched classes' largest rate `zmax` scales inversely with `h` in lockstep with `z_R = 5 n eps / h`, sitting between `0.03356` (`h = 2/512`) and `0.03434` (`h = 16/512`) of `z_R`. On the diagonal axis `(1, 1, 1)/sqrt 3` (which commutes with the colour turn), class `0`'s rate is uniform across all `1,296` modes to ten figures (`0.1197060080` down to `0.1082100303`); off the diagonal, class `0` spreads across modes while classes `1` and `2` remain below `0.03434 z_R`.

## Section 8: campaign 131 (reported; no outcome staked)

Citation (`ONE_READ1_STAKE.md` section 8; `ONE_READ1_AMEND4.md` item 2): `T_b = 512`, base `h = 2/512` (`z_R = 1.364242e-11`), `L = 12`, V-C, place `0`, diagonal axis, `1,296` modes off the cone; the turn about `(1, -1, 0)/sqrt 2`, the control about `(1, 1, -2)/sqrt 6` at `1e-2` (which fails if an untouched class reads above `z_R` on the kernel on any mode).

| row | class 0 `\|Gamma\|` (alone) | class 1 `\|Gamma\|` (alone) | class 2 `\|Gamma\|` (alone) | status |
|---|---|---|---|---|
| **(i) `eta = 0.1`** (`d = +3`) | `[0.1261535567, 0.1261535567]` (`1296`) | `[0, 4.576324e-13]` (`0`) | `[5.877859e-19, 4.580707e-13]` (`0`) | reported |
| **(i) `eta = 0.5`** (`d = +3`) | `[0.1528479116, 0.1528479116]` (`1296`) | `[5.199645e-19, 4.584936e-13]` (`0`) | `[5.877859e-19, 4.587326e-13]` (`0`) | reported |
| **(ii) `eps = 0.001` about `(0.707107, -0.707107, 0.000000)` (turn)** | — | — | — | **NOT READ** (`unbuilt`) |
| **(ii) `eps = 0.01` about `(0.707107, -0.707107, 0.000000)` (turn)** | — | — | — | **NOT READ** (`unbuilt`) |
| **(ii) `eps = 0.01` about `(0.408248, 0.408248, -0.816497)` (control)** | — | — | — | **NOT READ** (`unbuilt`) |
| **(iii) `d = 0`, read's class `0`** | `[0.1143248876, 0.1162401405]` (`1296`) | `[0, 4.583068e-13]` (`0`) | `[5.877859e-19, 4.588362e-13]` (`0`) | reported |
| **(iii) `d = 2`, read's class `0`** | `[0.1143248876, 0.1162401405]` (`1296`) | `[0, 4.582977e-13]` (`0`) | `[5.877859e-19, 4.588362e-13]` (`0`) | reported |

- **Campaign 131 (i):** ramping the width shifts class `0`'s rate uniformly across all `1,296` modes (`0.1194707120` at constant `h` -> `0.1261535567` at `eta = 0.1` -> `0.1528479116` at `eta = 0.5`) and leaves classes `1` and `2` at most `4.587326e-13` (`0.03363` of `z_R`).
- **Campaign 131 (ii) (`unbuilt`):** `campaign 131 (ii) turn eps 0.001`, `campaign 131 (ii) turn eps 0.01`, and `campaign 131 (ii) control eps 0.01` are NOT READ because `ONE_READ1_AMEND5.md` item 3 binds them to SPEC_S1X amendment 6's letter's kernel (build at `216f35f6`, letter not committed) and `ApiR::sxr_axis` is not on this branch.
- **Campaign 131 (iii):** at both `d = 0` and `d = 2`, the read remains on class `0`; class `0` `|Gamma|` spreads over `[0.1143248876, 0.1162401405]` (`tier_R.json`: `[0.11432488759877847, 0.11624014054755363]` at `d = 0`, `[0.11432488759877299, 0.11624014054755144]` at `d = 2`) and sits alone above `z_R` on `1,296` of `1,296` modes, while classes `1` and `2` remain at most `4.588362e-13` (`0.03363` of `z_R`), alone on `0`.
