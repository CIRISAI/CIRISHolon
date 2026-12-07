# THREE-FAMILIES-1 instrument: report

**File.** `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/wt-fam/engine/crates/holon-unify/examples/three_families1.rs`, 2688 lines. It is the only file created. There is no git activity.

**Not built and not run, as the brief required.** Expect the first `cargo build` to turn up compile errors. I reviewed it by hand for types and borrows, but I did not compile it.

## Amendment 1 (STAKE_PASS3 governs)

The instrument now follows `three_families_prefreeze/STAKE_PASS3.md`, as `THREE_FAMILIES1_AMEND1.md` directs. The changes are all in `read`; no gate, bar or plant changed.

- **Overall table.** First that applies: NOT READ, F, S, Q, P, T, U, N.
  - F now means A-FAMILY or C-FAMILY.
  - S is new and means L-FAMILY: the screw is a family map, with its node relation owed to arm M.
- **L's branch.** The table rows and their order are unchanged. LS3's flip counts (how many commute with L, and with T) are printed beside the branch.
- **Arm M** is printed as M-OWED, along with arm E's E-OWED.

The point I raise for the lead at the end still stands. AMEND1 says the expected overall outcome is N, but C's expected C-TRIVIAL-TASTE gives T, which ranks above N.

## Commands (from `engine/`)

```
cargo run --release -p holon-unify --example three_families1 -- gates
cargo run --release -p holon-unify --example three_families1 -- gates --plant NAME
cargo run --release -p holon-unify --example three_families1 -- read
```

- `--out DIR` overrides the output directory. The default is `../conformance/unify/three_families1/`.
- The plant names are: `gl1-l-noinv`, `gl1-t-right`, `gl2-pad`, `ls3-flip-now`, `ga1-tau`, `ga2-vinv`, `ga3-t2`, `gal-depth0`, `ga4-eta`, `gc1-rho2`, `gc2-substep`, `gb1-p4`, `gb2-swap`.
- `gates` writes three files: `GATES.txt`, `B_VALUES.txt`, and `GATES.marker` (only when its condition is met).
  - The marker carries the FNV-64 fingerprint of the source (`include_str!`), of `GATES.txt` and of `B_VALUES.txt`.
  - Exit code is 0 only if the marker is written.
- `gates --plant NAME` exits 0 only if that plant turns its gate red.
- `read` refuses with exit 3 if the marker is missing or any of the three fingerprints differs. Otherwise it writes `READ.txt`.

**Expected cost (estimate).**
- The exact finder stages take a few minutes in total. The beat of beats is the slowest of them.
- Arm B is the long part: 27 CELL1 runs, plus GB1's three runs at G = 256, plus the P4 plant at G = 128. CELL1 took 98 s per axis at G = 256, so this comes to roughly half an hour.
- `read` repeats the exact parts (a few minutes). It takes arm B's values from `B_VALUES.txt` and checks them against the marker's fingerprint.

## What is implemented

- **G0, instrument checks.** These block in the same way as an arm-L or arm-A gate.
  - The spin table has 24 classes.
  - `V^3 = -1` and `V` is unitary, both exactly.
  - NODES.md finding 1's closed-form frame equals the product of its five sub-step rotations, exactly, at all 40 points and in all three orders.
  - In f64, against the pinned code to `1e-12`: `walk3::beat_p_s`, `walk3::frame_matrix` and `held_reads::beat(true, k)`.
  - The start convention LS2 uses is checked against `held_reads::SUBS`.
- **Arm L.**
  - **GL1** is exact over Q(i) (held in Q(sqrt 3) with zero sqrt-3 part).
    - It runs at 40 points with rational half-angles, with their colour images and all three starts (360 samples).
    - It checks every relation the stake lists.
    - Two plants: `L` built with `V F_first`, and `T` built with the rightmost frame.
  - **GL2** is exact in Q(sqrt 3)(i) for the 28 torsion nodes, and in Q(c)(i), with `c^4 + c^2 - 1 = 0`, for the 8 golden-angle nodes.
    - It checks that all 36 are exact nodes, 14 at `+1` and 22 at `-1`.
    - It checks that colour maps the node set to itself.
    - For each triple fibre it tests: `L^3 = eps 1` with a single `eps`, `dim % 3 = 0`, and `tr L = tr L^2 = 0`. Given `L^3 = eps`, this is exactly "equal multiplicity".
    - Plant: the origin's fibre padded to dimension 6.
  - **LS1** counts the colour orbits, 6 fixed and 10 triples, and counts how many of them pass F5.
  - **LS2** is exact in `Q(sqrt 2)` using `held_charge::{held_list, g_exact, orbits, sigma_cyc, Qs2}`, read at place 5.
  - **LS3** uses the local-class finder (frame depth one) on the record beat.
    - It lists the elements outside `<K>` and `<L>`, and which of them commute with `L` up to sign.
    - It counts the even sign flips that commute with `L` and with `T`.
    - Plant: a flip with `W = 1`.
- **Arm A.** The extended finder has two stages.
  - **Scalar stage:** all 48 signed permutations x 216 translations in `(pi/3)Z^3` x start shift x `eta`. It keeps the half-trace.
  - **Matrix stage:** over `tau`, and over a constant `W` from the 24 cube-rotation spin classes (times one frame, in the local class). The test is exact: `nrm_1 u'(Pk+t) W = eta nrm_2 W u(k)^tau`.
  - **GA1**: 64 and 384 elements, compared set for set with `generations::exact_group`. Plant: `tau = +1` gives 32.
  - **GA2**: `K` is found with `W ∝ V` and `j = -1`. Plant: `V^-1` must fail at every one of the 40 points.
  - **GA3**: on `P (x) X`, the element `1 (x) X` is found; on `U(3k)`, the diagonal translation is found. The negative plant is `P (x) T2`, which must give 0.
  - **GA-L**: `L` and `T` are found up to sign, using GL1's relations. Plant: depth 0.
  - **GA4**: every reported element is re-verified. Plant: one element with `eta` flipped.
  - **AS1 and AS2** are computed symbolically on the group: the centralizer of `K`, its order-3 elements outside `<K>`, and F0', F4 and F5 for each candidate.
  - The node orbits of the centralizer are given as an f64 census, as the stake reports them ("Reported").
- **Arm C.**
  - **GC1 and CS1**: `O_h` and `D_6h` as integer matrix groups, with a test for whether each holds `Z_3 x Z_3`. Plant: `<rho> x <rho>` on R^6.
  - **GC2**: the designed frames, with each sub-step tripled, equal the record's frames at `3k`, exactly at 40 points.
    - The 27 translations by `(2pi/3)n` are exact on the designed beat at 9 sparse points.
    - Plant: one sub-step left at its original size. I expect 9 of 27 translations to survive it, which is fewer than 27.
  - **CS2** is counted from the record beat's group. **CS3** is counted from the `U(3k)` group: 27 translations, `27 x 36` nodes, the colour-blind diagonal, and the `3 + 8` split.
- **Arm B.** This arm is staked as a run, so it is implemented.
  - It uses CELL1's instrument in f64, on `Band::Beat(s)`, at `G = 64, 128, 256`, with `Lfac 16` and `Lcap 96`.
  - **GB1**: the frame at G = 256 against `0.19387 / 0.38874 / 0.72030`, within `1e-4` relative. Plant: P4 at G = 128 must give ln 2 to within `1e-5`.
  - **GB2**: the `1e-10` bar. Plant: an axis swap in place of the cycle.
  - **BS1** is evaluated in `read`.
- **Arm E** is printed as E-OWED.
- **`read`** prints, for each arm, the staked statements, then one branch from that arm's table in the stake's row order, then the overall outcome by the stake's table. NOT READ for C or B is printed beside the overall outcome.

## Functions used, with their signatures as found

- **`holon_closure::walk3`**
  - `beat_p_s(k: [f64; 3]) -> f64`
  - `frame_matrix(k: [f64; 3]) -> [[(f64, f64); 2]; 2]`
- **`holon_closure::held_reads`**
  - `pub type Q = [f64; 4]`
  - `frame(o: [usize; 3], k: [f64; 3]) -> Q`
  - `mul(a: Q, b: Q) -> Q`
  - `beat(p: bool, k: [f64; 3]) -> Q`
  - `pub const SUBS: [(usize, f64); 15]`
- **`holon_closure::held_charge`**
  - `held_list(l: usize, plant: Plant, threads: usize) -> Vec<HeldMode>`
  - `orbits(list: &[HeldMode], sig: fn([usize; 3]) -> [usize; 3]) -> Vec<Orbit>` (where `Orbit { members: Vec<usize>, open: bool }`)
  - `sigma_cyc<T: Copy>(a: [T; 3]) -> [T; 3]`
  - `g_exact(m32: [usize; 3], s: usize) -> Option<Qs2>`
  - `Qs2::new(a: i128, b: i128, d: i128)`, `Qs2::ZERO`, `add`, `div`, `show`, `to_f64`
  - `Plant::None`
- **`holon_unify::generations`**
  - `exact_group(step: Step) -> Vec<Elem>`
  - `signed_perms() -> Vec<([usize; 3], [i64; 3])>`
  - `Elem { perm: [usize; 3], sign: [i64; 3], shift: [bool; 3], eta: i64, tau: i64 }`
  - `Step::Split([usize; 3])`, `Step::Cayley`
  - My affine convention, `k'_j = sign_j k_{perm[j]} + ...`, is the same as theirs, so GA1 compares the element sets directly.
- **`holon_unify::cell`**
  - `walk_quat(q: [f64; 3], wrong: bool) -> (f64, [f64; 3])`
  - `chain_len(delta: f64, lfac: f64, lcap: usize) -> usize`
  - `fourier_points(l: usize) -> usize`
  - `chain_segment_entropy(p: &dyn Fn(f64) -> Vec<(f64, f64)>, norb: usize, l: usize, m: usize) -> f64`
- **`frames_exact` is not used.** It works only at grid modes `2 pi m/n` in `Z[zeta]` over powers of two. The stake's Pythagorean points have denominators 5, 13, 17 and 25, and the golden nodes are not cyclotomic. The exact arithmetic is therefore this file's own: checked `i128` rationals over a degree-2 and a degree-4 field. Overflow panics with `OVERFLOW` and never wraps.

## AMBIGUOUS points (the line numbers in items 1-12 are from before the amendment; the current lines, in the same order, are 547, 620, 793, 1016, 1915, 2024, 2077, 2320, 2408, 2425, 2462, 2591)

Each item gives the reading I implemented, the other reading, and what changes between them.

1. **Line 544: the beat of beats (A2).**
   - Implemented: `B_s = P_{s+2} P_{s+1} P_s`, read as "beat j in time is `P_{s+j}`".
   - Other reading: `P_s` cubed.
   - What changes: only AS2. The other reading's group contains the beat's, so AS2 would probably still be 0.
2. **Line 617: the local class (F1).**
   - Implemented: `W = w0 G`, with `G` one of the identity or the frames `F_first`, `F_mid`, `F_last` of `P_s`, each to the power `+-1`, and the constant on the left.
   - What changes: a wider reading, such as a frame on the right or frames at the image momentum, could return more elements for LS3 and GA-L. `L`, `L^-1` and `T` are all in this class.
3. **Line 790: "a constant W solved exactly".**
   - Implemented: an exact search over the 24 projective classes of cube spin rotations, not a linear-algebra solve.
   - What changes: an exact element whose `R` is not a cube rotation would be missed. GA1 cross-checks the search against GENERATIONS1's own solver, at 64 and 384 elements.
   - Why: a solve over 3x3 determinants at three sample points would overflow `i128` at the stake's points.
4. **Line 1013: F4 and F5 for arm A's candidates.**
   - Implemented: F4 is `j = 0` ("fixes the start, so acts trivially on the words"). F5 is "the register permutation is fixed-point free, or the affine part is not the identity".
   - What changes: these matter only if AS1 or AS2 finds a candidate. They can move a candidate between A-FAMILY and A-LABEL.
5. **Line 1912: GL1's "up to sign" relations.**
   - Implemented: one global sign over all 40 points is required.
   - Other reading: a separate sign per point.
   - What changes: GL1 could pass under the per-point reading and fail under mine, if the sign varied from point to point.
6. **Line 2021: GA3's two "plants".**
   - Implemented: the in-class `U(3k)` control must come out green, so I made it part of the clean gate. `P (x) T2` is the plant.
   - What changes: under the other reading, a `U(3k)` failure would count as an unconvicted plant instead of a red gate. Either way, no marker is written.
7. **Line 2074: GC2.**
   - Implemented: "U(3k) equals the beat at 3k" is checked frame by frame, because the whole beat at these points would overflow `i128`. The translation count uses pure translations, `W = 1`, at sparse points.
   - What changes: nothing, if the frames agree, since the beat is their product.
8. **Line 2317: the marker condition (this conflicts with the brief).**
   - Implemented: the marker is written when G0, arm L and arm A are green and all 13 plants are convicted. C's and B's gate states are recorded in the marker, and `read` prints C or B as NOT READ beside the outcome.
   - Why: the stake says that "Arms C and B report NOT READ on their own rows. Such a failure blocks only their own outcome."
   - What changes: under the brief's wording ("every clean gate"), a red GC or GB gate would withhold the marker. Changing this is a one-line edit: `write_marker = la && c_ok && b_ok && conv_all`.
9. **Line 2405: LS2.**
   - Implemented: the L-orbits are read at start 0. A K-orbit is `(k,0)`, `(rho k,2)`, `(rho^2 k,1)`, read together as the sum of the place-5 cumulative turns divided by the sum of the totals (HELD-CHARGE-1's `F_O`).
   - The start-to-SUBS offset `(3 - s) mod 3` is derived from the stake's `P_s`, and G0 checks it.
10. **Line 2422: "elements outside `<K>` and `<L>`".**
    - Implemented: literally, in neither subgroup. So `T`, which lies in `<K, L>`, counts as outside. Membership is tested against `1, K, K^2, L, L^-1, L^2`.
    - What changes: nothing in the expected branch, because the flips fail to commute with `L` under either reading.
11. **Line 2459: a gap in the L table.**
    - The case: LS1 holds, LS2 fails, L commutes with every element outside, and the thirds still single out L. No row covers this.
    - Implemented: it prints `L-NO-ROW` rather than forcing a row. The A and C tables get the same kind of named fallthrough (`A-NO-ROW`, `C-NO-ROW`).
12. **Line 2585: BS1.**
    - Implemented: `E_d` is taken at `s = 0`, `a = d`, `G = 256`. "Grid error" is the largest last-doubling change `|E(256) - E(128)|` over the nine `(s, a)`.
13. **Not marked in the code, for the record.**
    - `U(3k)` is evaluated at test points `kappa = 3k`, which are Pythagorean. A translation of `k` by `n pi/3` is then a translation of `kappa` by `n pi`. This keeps the arithmetic rational and exact.
    - A2 runs at 40 full-angle points of hypotenuse 5, not at GL1's half-angle points: nine frames at GL1's points would overflow `i128`. The stake asks for rational half-angles only for GL1.
    - GL2's plant uses the origin as its fixed node.
    - GB1 runs at G = 256.
    - The GB1 plant counts as convicted only if both hold: GB1 goes red, and the value is ln 2 to within `1e-5`.

## What the stake asks that the code cannot do without editing a pinned file

None of these needed an edit.

- `cell.rs`: `chain_gap`, `proj` and `qvec` are private, and `chain_gap` accepts only a `Row`, not a band.
  - I copied the three bodies into the example as `chain_gap_b`, `proj` and `qvec`.
  - I call the public `chain_len`, `fourier_points` and `chain_segment_entropy`.
  - GB1 checks the copy against CELL1's banked values.
- `generations.rs`'s finder takes a single dynamics, a constant `W` and pi-translations only. The extension to the carrier `(s, k)`, `(pi/3)` translations, the start shift, registers and frame depth one is all written in the example.
- `held_charge::held_list` takes a `threads` argument and always uses `par_map`. With `threads = 1` it runs one scoped worker thread. That is not parallel, but it is not strictly a thread-free program either.

## One point for the research lead, outside the instrument

The stake's "At the freeze" expects overall **N**. Its own Expected for arm C, however, is **C-TRIVIAL-TASTE**, and the overall table puts **T** ahead of U and N.

So if the arms come out as expected (L-IS-COLOUR, A-NONE, C-TRIVIAL-TASTE), the table as written gives **T**, not N.

The instrument applies the table literally and makes no special case for this.
