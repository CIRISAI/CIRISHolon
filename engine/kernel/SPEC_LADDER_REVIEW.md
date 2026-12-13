# SPEC_LADDER: its one adversarial review, and the answer to each item

The review is of the draft at `a5aa7ffa`, by a fresh agent that changed nothing in the repository and ran only its own
arithmetic. Its text is below, unchanged. The answers follow it. The contract as frozen is `SPEC_LADDER.md`.

## The review

FIX-THEN-FREEZE. SPEC_LADDER review: 3 blockers, 9 faults, 8 notes. The physics checks out: all eight MEET lines, the conserved whole, the copies, G-L2, G-L4, G-L5 and G-L6, and all four constants. The fixes are wording and gate scope, not redesign.

Verified (Python f64 in scratch, same IEEE rounding):
- Constants: H, C3, A48, S32 are each the f64 nearest what they name. Errors 4.8e-17, 3.3e-17, 8.4e-18, 5.0e-17. A48 == C3/4 exactly.
- MEET read (3a): I derived it myself. U†(X⊗I)U = c2 XI - s2 YZ, U†(YZ)U = c2 YZ + s2 XI, U†(YI)U = c2 YI + s2 XZ, U†(XZ)U = c2 XZ - s2 YI, and the same for the partner. That gives every sign and every C index exactly as written: C[5], C[2], C[7], C[6]. C[0], C[1], C[3], C[4], C[8], aT[2] and aP[2] commute with ZZ.
- (3b) OUT[4] is the Bloch purity. It is kept by any unitary, and the own turns are SO(3) about z on each side. Kept.
- (3c) The G-L6 one-read formulas are right: C[2] = 0.36 and C[6] = 0.64 from the product start. Measured errors 0 and 1.1e-16 against the 1e-14 bar. The whole after 50 reads is off by 6.2e-15 against 1e-12. Forward 50 and back 50 returns within 2.9e-15. Room in all three.
- (3d) i ± 3 keeps i mod 3, and the read is cellwise, so each class is carried into itself in both orders.
- (3e) The class-k cell is 150 + k + 120 = 270 + k. ld_mean_class comes out exact (error 0.0). No edge is reached in 40 frames: the reach is 30 + c to 270 + c. The j range both runs hold is -50 to about 149.
- (3f) On class cls every form has the constant phase ω^{m cls}. Diagonal shares are 1/3 - 5.6e-17 or 1/3 - 1.7e-16. Part 1 is +0.0 exactly. Off-diagonal |s|² - 1/9 is at most 6.9e-17. The three diagonals sum to 1 - 4.4e-16. The walk's left is 0.12 - 9.7e-17, with b = 0.5999999999999999. All pass, but the 1e-15 bars sit only about 2 to 5 times the measured error.
- (3g) G-L2: period 1 reads every cell. The edge tests i + 1 < 601 and i - 1 >= 0 are the base kernel's. b uses the same clamp and the same sqrt. 300 frames is the base kernel's own cap (n <- min(n, 300 - t)), and the front reaches cells 0 and 600 at frame 300 without a drop. Step for step, as claimed.
- Layout (2): the header ends at 160. CELLS ends at 0x5B20, SCRATCH at 0xAB20, PAIR at 0xACC0, FLASH at 0xC2C8, OUT at 0xC900, STYLE at 0xD080, PAINT at 0xD120, MARKS at 0x2A000. Nothing overlaps, every field is aligned, and the export count is 25.
- Marks (6): kinds 4, 5, 7 and 8 are valid Instance kinds; 0x30 and 0x20 match MATERIAL_GLOW and MATERIAL_METAL. Worst-case count: 1203 in WALK with period 1 (601 cells + 601 flashes + 1), 1006 with period 3, and 25 in MEET. All under 2040.

Blockers
B1 (§8 G-L3). "In each WALK pin ... abs(ld_norm - 1) <= 1e-12" fails for start 6: one cell of C3 has norm 1/3. Fix: bar it against ld_norm at t = 0 (that is, abs(ld_norm - N0) <= 1e-12), or exclude start 6.
B2 (§7 ld_set_budget). The budget is stored unbounded, and tagged marks ignore it. A budget above 2048 writes past MARKS. A budget at or above about 3781 traps out of bounds in WASM, where a Rust Vec does not. "budget_marks - 8" with a budget under 8 behaves differently under i32.ge_s and i32.ge_u. Fix: store clamp(m, 8, 2048), and say the comparison is signed.
B3 (§8 G-L1). "drawn from the scene's setters" defines neither the draw nor the ranges. With c2 and s2 off the unit circle, or a pump outside [0, 1], 480 reads overflow to inf and then NaN, against §1's "no routine stores a NaN". Fix: write the generator into the contract. Init parameters from §3's legal set, a in [0, 1], cls < period. MEET angles drawn as θ, then (cos θ, sin θ) for both the read and the own turns; pump in [0, 1]; kept in {0, 1}. List which exports are setters, and include ld_style, ld_paint, ld_set_budget and ld_set_cls.

Faults
F1 (§1). The rule says "Every sum runs left to right", but products and mixed chains have no stated order: (f64(k) - 1.0) x LANE x lanes; x(xT) + 1.0 + 1.5 q; HMAX x sqrt(g) + 0.5; HOLONR x sqrt(min(...)). Fix: "every chain of x or + is left to right, and a product binds before a sum."
F2 (§3 init and ld_set_a; alpha). "a <- max(0, min(1, a))". WASM f64.min and f64.max propagate NaN and fix max(+0, -0) = +0. Rust f64::max returns the non-NaN operand and leaves the signed zero unspecified. a = -0.0 gives different header bits and different signed-zero products in CELLS. Fix: name the WASM semantics, and require the referee to clamp with explicit comparisons (if !(a > 0.0) { 0.0 }...).
F3 (§3, §6). "for each i from 0 with ..." gives no upper end for the comb, the cells and the flashes. "Zero CELLS, SCRATCH, FLASH" does not say whether that is n cells or the whole region; with n = 600 after a run with n = 601, cell 600 is stale. Fix: "i from 0 to n - 1", and "whole regions (601 cells)".
F4 (§2, §3, §4). No init stores regime = 1, and G-L1 compares the header. Fix: both inits store regime <- 1.
F5 (§6). "ld_marks() writes OUT ... With scene = 0 it writes nothing": it does not say whether OUT is touched. Fix: with scene 0, OUT is left as it is. Also state that the inits leave OUT unchanged, since G-L1 reads OUT after the init call.
F6 (§3 ld_share). Forms m1 and m2 outside 0 to 2 make e negative under i32.rem_s, and there is no branch for that. Fix: the host passes m in 0 to 2, or e = ((m (i - I0)) mod 3 + 3) mod 3.
F7 (§4 "c2 to kept"). By offset, kept (76) comes before c2 (80), so the range is ambiguous. Fix: name the eight fields. Also say G-L6's "no own turns" means cT = cP = 1 and sT = sP = 0. Left at zero, they collapse the vectors.
F8 (§8 G-L6). "after one read" and "after 50 reads" are not given in frames. The first read is frame 3, so 50 reads is 52 frames. Fix: state ld_frame(3), then 49 more.
F9 (§8 G-L5). "the three diagonal shares add to one" does not say over m at fixed cls, or over cls at fixed m. Both pass. Fix: name it.

Plants (5)
P-L1: G-L2 convicts at a = 0.6 and 0.8, where b != 0. At a = 1.0 it differs only on a -0.0. G-L1 and G-L3 also catch it.
P-L2: G-L4 convicts for cls 0 and 1. For cls = 2 the plant reads no cell at all (i mod 3 = 3 never holds); G-L4 still convicts, because the read class then fails the hop-1 comparison. Correct as stated, but say that this is the clause that fires for cls 2.
P-L3: G-L4 convicts; classes mix.
P-L4: convicts with a wide margin. The map has eigenvalues c2 ± s2 = 1.33 and 0.54, so the whole grows about 1.6e6-fold over 50 reads.
P-L5: G-L5 convicts; the diagonal reads 1.
P-L6: G-L1 convicts.

Unconvicted except by G-L1. That gate compares the kernel with the referee, so it misses any misreading both sides share:
- A wrong rotation sense in any MEET pair, or s2's sign flipped everywhere. G-L6 reads only magnitudes, invariant under s2 -> -s2, and its start has C[5] = C[7] = 0, so those lines are never tested. Add G-L6b: aP = (0, 0, 1) and aT = (1, 0, 0); after one read aT = (c2, s2, 0) to 1e-15, signed. Then aT = (0, 0.6, 0.8) and aP = (0, 0.8, 0.6), with signed checks on aT[0] and aP[0]. Better still, add G-L6c: the referee applies diag(e^{-iχ}, e^{iχ}, e^{iχ}, e^{-iχ}) to a 4x4 ρ built from random Bloch data and compares all 15 components to 1e-14. That is independent of the eight lines.
- Own-turn sign or index errors in C. Orthogonal, so the whole is kept. Add: frames 1 and 2, before the meeting, with nonzero turns: C[3i + j] equals aT[i] aP[j] within 1e-15.
- kept = 0, GONE and the pump. Add: on the frame after a read with kept = 0, C equals aT ⊗ aP0 exactly, GONE equals the aP before, and |aT| <= 1.
- turned or FLASH taken from the new r. Add to G-L5's walk run: turned == ld_left EXACT. I checked that the two expressions and their orders coincide when l starts at 0.
- Mark fields: the comb on the wrong class, the lane sign, the paint slot, PAINT byte order (only defaults are ever exercised), and the budget path (never reached by default). Add G-L7: decode the records of one WALK run with period 3, lanes 1 and a nondefault ld_paint. Comb count is |{i < n : i mod 3 = cls}|. Holon k sits at y = (k - 1) x LANE, with rgb = PAINT[k] and tag 1 + k. Then one run with ld_set_budget(16) gives mark_count = 8 + 3.
- ld_out(k), ld_*_class(k) and ld_share for k outside 0 to 2 are never called by any gate. Add them to G-L1's per-call reads.

Notes
N1 (§3 Read). f counts only |b r|², what turned from right to left. The l -> r part (b l) is left out, so for start 0, "what the read turned" is half of it. Either say "the right-mover's turn" or add (b l_re)² + (b l_im)².
N2 (§6 WALK 3). With order 0, the flash sphere's height uses the d_i after the travel, which is a different amplitude from the one that was read. It can float at 0.5 over an empty cell.
N3 (§6 holons). An empty class gives ld_mean_class = 0, so a radius-0 sphere is drawn at x = -300.
N4 (§6 MEET). THINGR 0.7 with centres 1 apart means the side-by-side spheres interpenetrate. The gone sphere at q = 0 sits at x(8), interpenetrating the thing, and at q = 1 it sits 1.12 from the fresh partner. Suggest 0.45.
N5 (§6 MEET). A zero vector makes zero-length rods (pos == aux).
N6 (§3 init step 4). ld_set_budget(0) followed by an init resets the host's STYLE and PAINT. STYLE slots 12 to 15 have no stated default.
N7 (§3 ld_mean). Say whether it is two loops or one with two accumulators. The bits are the same; just name it.
N8 (§8 G-L4). "c is the offset of the read's class from I0": since I0 = 150 is divisible by 3, c = cls. Say so.

Nothing was written in the repository. My arithmetic ran in /tmp/claude-1000/s/251638134553/scratchpad.

## The answers, item by item (applied in one pass)

| item | answer |
|---|---|
| B1, G-L3 fails for a start whose count is not one | Adopted. G-L3 compares with the script's own count at `t = 0`. |
| B2, the mark budget is unbounded | Adopted. `ld_set_budget` stores 8 to 2048; integer comparisons are signed (section 1). |
| B3, the pin generator is not in the contract | Adopted. Section 8, G-L1, gives every draw and its range; the meeting's coefficients are drawn as angles, the pump in 0 to 1; the style, paint, budget and class setters are drawn; out-of-range arguments are read after every call. |
| F1, operation order beyond sums | Adopted: section 1, "Order". |
| F2, minimum and maximum differ between the two languages | Adopted. `clamp01` is written as two comparisons, and `alpha` and `g` are built on it. A NaN or a negative zero gives `+0.0` on both sides. |
| F3, loops with no upper end; partial zeroing | Adopted: every loop is `0` to `n - 1`; an init zeroes the whole regions. |
| F4, no init stores `regime` | Adopted with N6: `regime` is 0 before the first init and 1 after, and the first init is what resets the style. |
| F5, OUT with no scene | Adopted: left as it is; no init touches OUT, STYLE or PAINT beyond the first. |
| F6, a negative remainder in `ld_share` | Adopted: `e = (((m (i - I0)) mod 3) + 3) mod 3`. |
| F7, "c2 to kept" | Adopted: the eight fields are named; "no own turn" is defined. |
| F8, reads against frames | Adopted: the first read is on frame 3; G-L6 gives its frames. |
| F9, which three shares add to one | Adopted: over `m` at each `cls`. |
| The plants | P-L1 and P-L2 say which clause fires. Four are added for the faults the review names: P-L7 (the turn's sense), P-L8 (FLASH from the new `r`), P-L9 (the comb's class), P-L10 (the pump's place). |
| Faults only the bit comparison would catch | Adopted, each with the gate proposed: G-L6b (the sense of the turn, signed), G-L6c (the step itself, through a 4 by 4 matrix, apart from the eight lines), G-L6d (the own turns keep a product), G-L6e (letting go, the pump, GONE), `turned` equal to `ld_left` in G-L5, G-L7 (the marks' fields, a painted class, the budget's path). |
| N1, FLASH counts one direction | Adopted: it counts both, `(b r)^2 + (b l)^2`. |
| N2, the flash sphere's height | Adopted: a fixed height, `HMAX + 0.5`. |
| N3, a holon for an empty class | Adopted: a holon is written only for a class that holds something. |
| N4, spheres inside each other | Adopted: `THINGR` is `0.45`. |
| N5, rods of no length | Adopted: an arrow is written only for a vector that is not zero. |
| N6, the style reset's trigger | Adopted with F4. Slots 12 to 15 default to `0.0`. |
| N7, `ld_mean`'s loops | Adopted: one loop, two accumulators, named. |
| N8, the offset `c` | Adopted: it is `cls`. |

The G-L5 bars stand at `1e-15` with their derivation written beside them; the review measured `1.7e-16` and
`4.4e-16` against them.
