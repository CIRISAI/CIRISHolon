# What the documentation pass could not establish

The pass of 2026-12-13 wrote a comment for every function and every constant of the 15 hand-written fragments. Where
the reason for a line could not be established from the SPEC, the referee or the record, no guess went into the
fragment. The question is here instead, one row each. Line numbers are those of the documented files. A row leaves
this file when its answer is written into the fragment's comment, with the digest proof of `PROOF.txt` taken again.

## S0: `00_memory`, `20_acuity`, `30_coarse`, `40_marks`, `50_exact`

| fragment | line | the question |
|---|---|---|
| `40_marks.wat` | 113 (`$alpha`) | A NaN `d` traps the kernel: the minimum keeps the NaN and the unsigned truncation of a NaN traps. The referee's `alpha` tests `d < 1.0` and returns 255. `SPEC.md` 2 bars NaN, so no gate sends one. Is that difference the intended contract? |
| `40_marks.wat` | 170 (`$marks_coarse`) | The kernel's signed truncation of `cpp` traps on NaN or on `cpp >= 2^31`. The referee's `cpp as i32` saturates. `$allocate` sends a NaN `cpp` to coarse on both sides. Does `SPEC.md` 6 owe a bound on `set_view`'s `cpp`? |
| `30_coarse.wat` | 203 (`$cdf`) | `SPEC.md` 5 says the input is always finite here. When `x*x` rounds to `a*a` while `abs x < a`, the square root is 0 and `$atan` receives an infinity; the huge branch returns `pi/2` on both sides, so the bits agree. Does any `(j +- 0.5)/t` with `t <= 300` reach this case at `a = 0.9`? |
| `30_coarse.wat` | 227 (`$bin_mass`) | Is a bin's mass never negative in floating point, that is, is the cumulative monotone? A mass between `-1/255` and 0 truncates to alpha 0 without a trap and is still drawn. |
| `00_memory.wat` | 63, 180 | `SPEC.md` 3 and `S0_RESULTS.md` say "4 pages"; the memory line is 500 pages (`SPEC_HAND1` 2). Pages 497 and 498 have no global here, and HAND-1's page-499 bases live in `d0_hand1.wat`. Who owns pages 497 and 498? (On the forks they are L2's.) |
| `40_marks.wat` | 227 (digest) | `straight(a)` pins the digest per frame (`SPEC.md` 10). Which gate letter reads that pin is not established from `S0_RESULTS.md`; the header cites K5 and `pins.sha256`. |

Carried from the two fragments documented first (`10_walk`, `a0_read1r`):

| fragment | the question |
|---|---|
| `10_walk.wat` | `$init` stores `regime` last. Why last? |
| `10_walk.wat` | The referee's `Walk::step` comment says "travel, then read"; its code and `SPEC.md` 4 take the coin first, then the travel. Which is this tier's order for matter? |
| `10_walk.wat` | Does the start value of the Rust `.sum()` matter? No pinned total is zero, so the bits agree. |
| `a0_read1r.wat` | Why are the ramps `delta` as `(1 + x)` and `h` as `(1.5 - x)`? |
| `a0_read1r.wat` | Why are the rational forms used for `e` and the turn in place of the exponential and the cosine? |
| `a0_read1r.wat` | Why is the ledger's tier number 16? |
| `a0_read1r.wat` | Why does `r1_zero` use 32-bit stores and `r1_copy` 64-bit ones? |
| `a0_read1r.wat` | Why is the holon's sphere of size 8? |

## S3 and S4: `95_nucleus3`, `97_atom4`

| fragment | line | the question |
|---|---|---|
| `97_atom4.wat` | 700 (`$a_kick`) | Every force term is kicked as `f + 0.0`. Its effect is stated (a `-0.0` force kicks as `+0.0`). Why the referee's half kick adds `0.0` was not found. |
| `97_atom4.wat` | 113 (`-708.0`, `709.0`) | `SPEC_S4` gives the cut-offs and not their reason. The reason written is this pass's arithmetic: at `x = -708` the built scale is the least normal one. The referee's author confirms or corrects. |
| `97_atom4.wat` | 1292 (`$a_layer`, dwell ceiling 255) | The 255 is the referee's by the SPEC; whether the count is a `u8` there was not checked. |
| `97_atom4.wat` | 119, 1127 (`$a_envelope`: 0.9, 1e-4, 200, 80) | The values are the referee's by the SPEC; why they were chosen is in neither. |
| `97_atom4.wat` | 121, 1017 (`$a_rout`: 2.0, 1.5, 200.0, 64, 80) | The same. |
| `97_atom4.wat` | 130 (seed `0x53415421`) | Its bytes spell "SAT!"; what the name means in the referee was not read. |
| `97_atom4.wat` | 1877 (`a_rms`) | With no atom observed the result is `0 / 0`. Does the referee's `a_rms` do the same? No certified script reaches the case. |
| `97_atom4.wat` | 1646 (`a_init`) | The referee computes `dt_ref4` before the scene; the kernel computes it after and leaves `dt4` to `$a_envelope`. The bits agree by the gates. Which order is the contract? |
| `97_atom4.wat` | 39 (LEAN) | No theorem is computed here. The pointer to `Tiers.lean` `closed_comp` reads the coarsen and refine as a tier boundary: keep it, or write `none found` alone? |
| `95_nucleus3.wat` | 110 (`$n_post`) | S3's post stops writing at 256 rows, as S1 and S2 do; S4's traps. Both are in their SPECs. Why did S4 change the rule? |
| `95_nucleus3.wat` | 225 (`n_frame`) | `SCAFFOLD.md` section 13's gate table says N4 ends at 9 refusals; its amendment, `SPEC_S3` and the run say 10. The comments follow the amendment. |

## L1: `b0_loop1`

| line | the question |
|---|---|
| about 270, `$l1_ent` | No fragment of `src/` calls it. Why is it kept? |
| about 520, `$l1_Xp` | No fragment of `src/` calls it (the point uses `$l1_bxp`). Why is it kept? |
| `$l1_mmul` locals | It declares 8 `f64` locals, `t0r` to `t3i`, and never uses them. Why? |
| `$l1_bx`, `$l1_bxp` | The old comment says the closed forms were checked against the chain over signed zeros and random values. Where is that check recorded? |
| step 3, `1e-14` | `SPEC_L1` sets the threshold below which the band axis counts as zero. Why that size? |
| `$l1_sincos`, `64.0` | Is the bound there to keep `n` times `PIO2_1` exact, or because it covers the largest argument the point makes? |
| step 5, `phi_out`, `phi_in` | What are `(0, -1) Uk` and `(0, -1) Up` in the frame's words? The SPEC and the referee give only the formula. |
| step 7, the contact | What is the contact here, and why does `T` start from `(-0.5) Up`? |
| step 5, `XO`, `XI` | `k_a + 0.5 l_a` and `p_a - 0.5 l_a` are one number in exact arithmetic. Why does the SPEC write them two ways? |
| `$LM_XK`, `$LM_XC`, `$LM_XQ` | Each is 5 slots wide; the point writes 3, 2 and 2 of them. Why that width? |
| the WORK page map | The `$LS_*` and `$LM_*` globals are absolute addresses kept in the fragment (rules A1, A2). Why were they not put into `00_memory.wat` at the first assembly? |

## S1, S1P and S2: `60_walk3`, `70_acuity3`, `80_exact3`, `90_links2`

| fragment | line | the question |
|---|---|---|
| `60_walk3.wat` | 469 (`$w3_m2_fine`) | The old comment says an axis outside 0 to 2 is read as 0. For axis 3 to 5 every site reads coordinate 0, as the referee's `Walk3::m2` does. For axis 6 and up the kernel takes the shift modulo 32 and Rust overflows. Which behaviour is the contract? |
| `70_acuity3.wat` | 280 (`$w3_marks`) | The exit on `i >= N3` never fires on the box. Is it left from the sweep of the full lattice that the box replaced? |
| `80_exact3.wat` | 194 (`x3_step`, the cap of 7 frames) | The SPEC states the cap and not its reason. At frame 7 every integer fits in `2^28`; an eighth frame reaches `2^32`. Is the room in 32 bits the reason, or is 7 the frame of the tie? |
| `90_links2.wat` | 52 (`PROP2`, `dt = 1/8`) | Why an eighth? The SPEC states it; G3 checks `U^8 = exp(-i W)`. |
| `90_links2.wat` | 456, 472 | The mark scales `0.25` (a site's radius) and `0.125` (a link's width): a site holds at most 2, so its radius is at most half the spacing. Is that the reason, and what bound on the flux sets `0.125`? |
| `90_links2.wat` | 327 (`g_init`) | `kind` is not checked against its range. A value of 3 or more reads past `INIT2`'s three slots, where the referee panics. Which is the contract? |
| `90_links2.wat` | 518 (`g_frame`) | There is no cap on `t2`, and a negative `n` while coarse subtracts from `t2`; the referee does the same through a wrap. Which is the contract? |

## HAND-1: `d0_hand1`

| line | the question |
|---|---|
| 644, 727 | `$h1_mmul_step` and `$h1_step_mmul` match `$l1_mmul` bit for bit on generic entries (0 of 400,000 differ in a scratch test). Where an entry is exactly zero the sign of a zero in the product differs: the first product of every chain differs in 93,852 of 600,000. Why this never reaches a pinned result is not established (`gate_hand1`: 65,536 points; stage A2: 91,720). Does "bit-exact" owe a proof, or a gate on inputs with exact zeros? |
| 124 | The pinned weight `GW[0]` is `0x3FD64340F7E7B66A`, one unit in the last place under the double nearest `(18 - sqrt 30) / 36`, `0x3FD64340F7E7B66B`. Why does the referee's table hold the lower neighbour? Kernel and referee hold the same bits, so the gates match. |
| 72 | `H1_META` at offset 8 (`nax`) is written and read by nothing. Is it left over? |
| 189 | `$H1_NS`, `$H1_TA`, `$H1_TB` and `$H1_STEP` are declared and used by no function. Are they left over? |
| 84 | `SPEC_HAND1` section 5 names L2's `$b2_*` routines and section 1 names `beat2::atan2_k`. The fragment carries its own `$h1_*` copies, token for token L2's apart from names, and the referee uses `bk_trig::atan2_k`. Does the SPEC owe an amendment? |
| 1757 | `SPEC_HAND1` section 5 says every `h1_eval` call writes the constant matrices and loads the list. The fragment writes the constants once and lays out a list only when `list_id` changes. The bits are the same unless page 499 is written from outside between calls. Does the SPEC owe that sentence? |
| 1600 | `SPEC_HAND1_READ` 4.4 step 7 gives the rule at `sd == 0.0` without its reason. The comment's reason is this pass's own algebra: at `sd = 0`, row 0 and column 0 hold only `a[0][0]`, and row 0's right-hand side is zero. The referee's author confirms or corrects. |
| 303 | `$h1_atan2` keeps fdlibm's branches for negative `y`, though it is only called with `y >= +0`. It is L2's copy unchanged. Are those branches needed? |
| 871 | "The field touches the walk once a frame, at the start of a frame" is this pass's reading of `SPEC_HAND1` 4.4's clock slots `[0, 5, 10]`. The SPEC says only "clock slots". |
| 30 | Rung 6's sentences in `story.rs` are about charge in thirds and the forces meeting, not light's response. HAND-1's tie to rung 6 comes from the kernel's philological backpass, not from the rung's own text. |
