# Mend 1: how the conflicts between the five designs are settled

Read with DECISIONS.md. Where a design departs from DECISIONS.md, the design's evidence was checked by the session; these
rulings stand for draft 2.

R1. Keys are read in SO(D): the rotation nearest `M` (Kabsch: the polar factor with its last singular direction's sign
flipped when `det(U V^T) = -1`). The polar factor's determinant is printed for every key, and the count of keys whose
polar factor has `det = -1` is printed per write (design_schedule F2: det -1 fits put BEAT at PERIOD-15 through a
phase-pi spike). Section 1's reading of the lead's words says so: Plato's Key allows reflections; this campaign reads
the rotation and prints the reflection.

R2. The polar route is design_numerics's scaled Newton iteration (P = 7.99e7 multiply-adds a key, error envelope
`(4D + kappa) u`, refusal at `kappa_est > 2^44`, orthogonality bar `2^-36`, residual bar `2^-40 ||M||_F`). P10a is the
update with the transpose dropped. G17 has its own plant P17 (per-axis scaling); P15's `tr(A B)` is invariant under
conjugation and is G15's alone. The sheet prescribes the route and the order of every sum, so G15 is EXACT; the derived
tolerances are written as the fallback. S-HAAR's correct row is [-3.0, 3.0].

R3. SCHEDULE: `z_S = 5.3096` (N = 182,016 = 12 x (7,600 + 7,568)). The counts `V_w(5)` and `V^g_w(5)` take
comparator bars (twice the largest value of the same quantity at the shift by 15), not normal-quantile bars
(design_schedule F1).

R4. The floor keeps five rungs {16, 4, 1, 1/4, 1/16} on V6D and DS both; at P = 8.0e7 and PHI = 5.2e6 the total fits
under 1.0e14 (design_feasible's script, rerun with those values; the stake states the total it gives). The ladder is read
from the top and stops at the first miss.

R5. CHAIN is design_chain's `e_t` (antisymmetric share of `C^T M`), its quarter-matching unit with the correlation
factor, the size floor `e_min = sin^2(0.1)`, the VOID rule; D8's `r_t` is not used (fails under direction-dependent
shrinkage, seed 404). Under H0, CHAIN reads any (VOID expected): the hypothesis table and the expected line say so.

R6. TEXT's list is a confound of ORDER's byte keys and RETURN, not of SCHEDULE (design_logic). JOINT reads VOID for
a mirror write whose chain is VOID or UNRESOLVED, UNRESOLVED for a SCHEDULE UNRESOLVED write (design_logic).

R7. `engine/kernel/build.sh`'s exclusion list gains `00_memory_gwd.wat` and `g1_goldworm_dense.wat` (else `kernel.wasm`
changes; precedent f991ff3b5); `build.sh` joins new or changed files, and G5 checks `kernel.wasm` and `gw.wasm`
byte-identical after the change. G3 drops `gategw.mjs`'s speed line unread (nothing timed).

R8. Disk free is 55,434,006,528 bytes at the mend (`df -B1`).

R9. DEPTH: design_chain's per-test unit from 8 disjoint group pairs, Student t at 7 df, `t_D = 6.1313`, 42 tests.
TEXT: Student t at 15 df, 4.2896, SE from the 16 groups.
