# DRIVE-PROGRAM-1: the blind review of the stake draft

Reviewed 2026-12-09 by a fresh agent (model opus) that saw only `DRIVE_PROGRAM1_STAKE.md` at `8cc59ec6` and the files it
cites. Its numerical checks were off the staked points: transverse modes `(3,7), (1,1), (7,5), (2,6), (0,0), (8,0), (0,8),
(16,16)`, `t1 = 5, 11`, the 8- and 16-grids; it did not evaluate `k* = (8,4,2)`, the mode `(5,3)`, the set `S` of G4 or the
15 X2 targets. Its check scripts were kept in the session scratch folder and are not part of the record. Verbatim below.

---

**Review of DRIVE-PROGRAM-1 stake (8cc59ec6)**

The prereg audit passes (`ADMITTED`). D1 holds. The core counts and five of the plants check out. Four faults must be fixed before the freeze: an unspecified Pauli in the line walk that no gate catches, a wrong claim about the (0,0) cone, the frame map treated as one-to-one, and a gap in L2's branches.

All my numbers were taken off the staked points. I used transverse modes (3,7), (1,1), (7,5), (2,6), (0,0), (8,0), (0,8) and (16,16), t1 = 5 and 11, and the 8- and 16-grids. I did not evaluate the 15 X2 targets.

**What holds**
- **D1:** `turn(a,j)^m = turn(a,mj)` for every whole m (m = 0 is the identity, m < 0 is the dagger).
  - The period 32 on t1 and t2 follows because `turn(a, j+32) = -turn(a, j)` appears twice in the frame. On t3, `exp(-2πi s_3) = 1`.
  - Axis 2 is handled correctly: `turn(2, 2k3)^m3 = turn(2, 2 m3 k3)`, which is the frame at mode m3·k3.
- **D3 counts:**
  - The k\* table: all settings verified.
  - The size bounds of 8 at (1,1,1) and 5 at (24,12,6).
  - U8: X2's modes have per-axis gcds 8, 2, 1, giving 30 × 24 × 16 = 11,520 starts and 172,800 frames.
  - G4 needs 524,288 equalities.
  - `6·4^d − 5` holds for d = 0..5.
  - `<a, y, u4>` with u4 = U(0,0,4) generates the same group as the axis-only 8-grid, which is 2O.
- **Plants that convict:**
  - G2.
  - G4: the sector `m3 k3 ≢ 0 (mod 64)` is exact.
  - G5: the setting (0,0,−3) gives mode 26, and at d = 1 c appears only through the input-picked leaves, so 3 of 4 inputs.
  - G6: the norm at T = 1 is 0.158 at (3,7). In general it is `6|W++|²`, which cannot equal 2 because 1/3 is not dyadic.
  - G7 (a) and (b).

**Findings**

1. **MUST FIX – §2 line walk, G6, G7, L4: `P± = (1 ± s_1)/2`.**
   - In the stake's own indexing (§1, `turn(a,j) = exp(-i…s_a)`, a = 0, 1, 2), `s_1` is axis 1's Pauli, σy. The line walk equals the frame only with σx (`s_0`).
   - Checked off-point: the one-frame Fourier sum minus `frames_exact::frame(32,(t1,3,7))` is 2e-16 with σx and 0.16 with σy, at t1 = 5 and t1 = 11.
   - No gate ties the line walk to the frame. G6 and G7 pass with either Pauli.
   - Fix: write `s_0` (σx), and say so in the G6 and G7 plant text too. Add a gate: `Σ_y G_1(y) ζ^(−t1·y)` after one frame equals `frames_exact::frame(32, (t1,t2,t3))` for all 32 values of t1. Plant: projectors on σy.

2. **MUST FIX – §6 third bullet and §10 M-PARITY-PROTECT: the transverse-mode (0,0) cone.**
   - With W = 1 the frame is `P+ S² + P− S⁻²`. After T frames the field is P+ at +T cells, P− at −T cells, and **zero at every interior cell**, not only those of one parity.
   - Exact run at (0,0) and at (16,16): 64 holes over T = 1..8, which is every interior cell.
   - R6's parity zeros belong to a different object (the 3D point source).
   - Also, "the union over transverse modes … is the 3D point source's cone" is wrong. The on-axis 3D amplitude is the **sum** over transverse modes, and nonzero in the union does not imply nonzero in the sum.
   - Fix both statements.

3. **MUST FIX – D3 bullet 2, L3(b), L3(c): the frame map is not one-to-one.**
   - BARRINGTON-1 recorded 7,232 distinct frames on the 32-grid. I reproduce 80, 800 and 7,232 on the 8-, 16- and 32-grids, with fibre sizes 4, 64 and 1,024.
   - The identities `U(t1+16, t2, t3) = U(t1, −t2, 16−t3)` and `U(t1, t2+16, t3) = U(t1, t2, 16−t3)` hold.
   - 1,352 of the 7,232 fibres contain modes with different gcd profiles. On the 16-grid analogue, 1,433,577 (start, target) pairs differ between reach-by-mode and reach-by-matrix.
   - So L3(b)'s "reachable by some setting … equals the count D3 gives" is undefined: it can mean either.
   - Read literally (all 32³ settings per start, matrices compared), it is about 1.07e9 exact driven frames, which is not feasible.
   - Fix: define (b) by matrix equality, computed from the table of 32,768 frames over the 216 gcd-profile lattices, and restate D3's expected count by matrix. Or define it by mode, in which case (b) is arithmetic.
   - Replace "all 32,768 frames" with "the frames of all 32,768 modes (7,232 distinct, BARRINGTON-1)".

4. **MUST FIX – L2a branches and work count.**
   - If the read-back mode differs from the start, or the frame count is wrong while the values are correct, no branch fires. Fold both into L2-OFF.
   - The count "4 x 1 + 4 x 19 + …" is wrong. The exact count is:
     - at k\*: 76 + 1,456 + 97,024 + 100,335,616 + 25,157,622 = 125,591,794;
     - at the other three starts: 3 × 98,556 = 295,668;
     - total: 125,887,462 driven frames.

5. **SHOULD FIX – G1 plant sector.** "Every frame with t2 not in {0,16}" is wrong. 1,920 modes with t2 outside {0,16} leave the frame unchanged under the plant, for example (0, t2, 8) and (0, t2, 24), where C = ∓iσz. The plant still convicts through 62 of the 64 axis-1 turn digests. Restate the sector as the turns `turn(1, j)`, j ∉ {0, 32}. Also, "3 + 16 digest pairs" does not say what the 3 are; list them.

6. **SHOULD FIX – G3 plant text.**
   - The axis-2 turns are diagonal ζ powers with e = 0. Only the 2(|m1|+|m2|) = 64 factors on axes 0 and 1 double.
   - The exact carrier is k = (0,0,0) under (16,16,16): the unreduced turn(0,0) is `[[2,0],[0,2]]/2`, the product reaches 2^64, and it traps at the 63rd multiplication.
   - Replace "Σ|m_a| ≥ 63" with that, and name the run (G4's (16,16,16) at k = 0).

7. **SHOULD FIX – D3: "Q_8 and 2O give AC^0[2] and ACC^0[6]".**
   - BARRINGTON-4 R1 records ACC^0[2] for Q_8, not AC^0[2] (the line summary says AC^0[2]).
   - Programs over a nilpotent group such as Q_8 need exponential length for AND_n (Barrington, Straubing and Thérien, 1990). So Q_8 sits strictly inside AC^0[2].
   - For a solvable group such as 2O, polynomial-length programs give CC^0-type functions, within ACC^0[6].
   - What is derived is "within". Use that word and credit BST 1990. The wording is inherited from B4 R1 and PRIOR_ART C46, so the lead should rule on it.

8. **SHOULD FIX – L2b.**
   - Pin the full trace (`Sc::new(e, m0+m3)`), not `frames_exact::half_trace`. The half-trace of 2O's `exp(−iπ/4 σ)` is √2/2 with e = 1, which would read a finite-order element as infinite.
   - The test is sound with the full trace, because Z[ζ_64] is the full ring of integers.
   - "Six numbers or conditions" counts seven. List them.

9. **SHOULD FIX – L4 content.**
   - By G7's dilation (gated), M = 2..4 are copies of M = 1.
   - Front attainment is forced in closed form: `G(±2T) = (⟨±|W|±⟩)^T P±`. So L4-SHORT fires exactly when one 2×2 entry of W at (5,3) is zero, and §8's "attainment not derived" is wrong.
   - Only the fill is a read, and it is a property of the undriven walk.
   - In the census, report SHORT separately from holes. Off-point, (8,0) and (0,8) are SHORT, while (3,7), (1,1), (7,5) and (2,6) are filled.

10. **SHOULD FIX – definitions.**
    - Define T\*(n) = "none" when no T ≤ 8 qualifies. That happens at spacing 1 under M ≥ 2, which L4-FILLED itself prints.
    - Pin the line's extent and the field digest: site range (for example y ∈ [−64, 64] half-cells), zeros included, the field reduced as a whole. M-VOLUME-SCALE relies on this width.

11. **SHOULD FIX – D4 and the branches.**
    - `whole_hop_front` and `reach_hop` take ℕ hops. For m < 0, cite `m_tick_slab_bulk` (ℤ, bulk) or state the up/down swap.
    - L1-OFF can never be reported, because red gates stop every line. L1 also has no INSTRUMENT branch, although §5 says every line has one.
    - G5(b) should also check that each setting is the representative in (−P/2, P/2], since L2a's size bounds rely on it. Add the bound for (8,28,30), which is 4.

12. **SHOULD FIX – instrument and credits.**
    - CLAUDE.md step 3 asks for a tier native on the GPU. Cite the precedent or ruling for an exact CPU-only tier (B2 is CPU-only).
    - Give the literal `grace-sched` command, as ARRAY_DRIVE1_STAKE lines 90–91 do.
    - State whether driven frames are cached per setting or rebuilt per instruction. It changes L2a's cost about fivefold.
    - Credit Barrington, Straubing and Thérien (1990).
    - There are no hedge words and no novelty claim.

**Feasibility (exact arithmetic, 1 to 4 threads)**

| Run | Size | Cost |
|---|---|---|
| G1 and G4 | 524,288 driven frames, up to 80 sparse turn products each, about 4e10 ops | minutes |
| L2a | 1.26e8 driven frames | about 5 to 20 minutes on 4 threads, plus the referee |
| L2b | under 1e5 products | seconds |
| L3(a) | about 1e10 ops | about 1 minute |
| L3(c) | 32,768 frames | seconds |
| L3(b) by mode, or by the frame table | per gcd-profile lattice | seconds |
| L3(b) literal | about 1e9 frames | not feasible |
| L4 | 32 fields; measured off-point at T = 8: largest coefficient 2^14, shared exponent at most 15, so \|G\|² terms stay under about 2^28 | trivial; fits i64 with room to spare |

**Verdict:** sound in its core (D1 forced, the counts right). Freeze after the four MUST FIX items (the line-walk Pauli and a gate tying it to the frame, the (0,0) cone claim, mode against matrix reach in L3, L2a's missing branch and its work count) and the SHOULD FIX pass.
