# SPEC_LANDSCAPE amendment 1: the node row's length, the walk G-LS7 compares with, and what the gates read

Committed alone, before any gate of tier LANDSCAPE was run. **What was already seen.** The referee
(`holon-kernel-ref/src/landscape.rs`) and the fragments (`src_landscape/`) are written. The module builds and
validates: 9,608 bytes, 0 imports. The generated node fragment lists the 36 rows; 28 of them, orbits 0 to 7, fall in
16 face cells, as section 3 says. No gate, kernel call or pin has been run, and no number of any gate has been read.

The amendment changes no bar, no tolerance and no staked number. Item 1 removes a contradiction in section 6.
Items 2, 7 and 8 name what the gates read, where the contract left it open. Items 3 to 6 and 9 to 11 settle readings
the code needs.

1. **A NODES row is 64 bytes.** Section 6 lists `i, j, l, orbit` (16 bytes), `k1, k2, k3` (24), `S, VV, G` (24),
   and then "8 bytes 0". That makes 72 bytes, and 36 rows of 72 bytes run past `0x0C00` into NODEG. Section 4 gives
   the rows as 64 bytes. The "8 bytes 0" is struck: a row is `+0` i, `+4` j, `+8` l, `+12` orbit, `+16` to `+39`
   k, `+40` S, `+48` VV, `+56` G.
2. **G-LS7's walk is HAND-1's.** `holon_unify::lorentz3::walk_matrix` calls the platform's `sin` and `cos`, so it
   is the walk G-LS0 builds W from. It cannot be a bit comparison. The certified walk is `hand1.rs`'s `step` and
   `walk_matrix`, which use `holon_unify::lorentz`'s `M2` and `C` with `loop1::sincos`. They are private to `hand1`.
   G-LS7's walk clause therefore compares the referee's `walk` at each of the 216,000 table points against two
   things, bit for bit, the sign of a zero included:
   - the test's own copy of `hand1`'s step, built from the public `M2::id`, `M2::sigma`, `sc`, `add`, `mul` and
     `loop1::sincos` exactly as `hand1.rs` writes it, read through `lorentz3::vs_of`;
   - `hand1::walk_vn(0, k)`, against `sqrt(VV)`.
3. **`ls_style_reset` resets PAINT too.** It stores STYLE's defaults (`0.0` in slots 5 to 15) and PAINT's defaults
   (slots 4 to 7 zero), both as listed in section 8.
4. **`ls_gap_at`'s guard is `!(|k_a| <= 4.0)`.** That is `-1.0` for `|k_a| > 4.0`, as written, and also for a NaN.
   A NaN would otherwise reach `ls_sincos` and trap.
5. **The 64 `ls_gap_at` points of G-LS1** are drawn from the script's generator after its calls are drawn, each
   point as `k1, k2, k3 = 8 (u - 0.5)` and then `lam = u`.
6. **G-LS1 also compares the table.** After `ls_table`, each script compares the three arrays `S`, `VV`, `G` whole,
   byte for byte, by their FNV-1a 64 digests. This is a stricter read.
7. **Where G-LS2 to G-LS6 are read.** Each is read on the kernel (`gate_landscape.mjs`, through its exports) and on
   the referee (the test `landscape_ref.rs`). Both must be green. The referee supplies the numbers the kernel's read
   compares against, in the pin file's head line: the rows' bounds, the closing strengths, the floor points and their
   bits.
8. **G-LS5's descent.** The descent is Nelder and Mead on `ls_gap_at(k, 1.0)`, run on the kernel's export and on the
   referee's `gap_at`:
   - the start simplex is the start and the start plus `0.05 e_a`;
   - the coefficients are reflection 1, expansion 2, contraction 0.5, shrink 0.5;
   - it stops when every vertex lies within `1e-12` of the best in each component, or after 20,000 steps.

   The bars are section 10's.
9. **The node rows' offsets from the exact nodes, for G-LS2's `B_node`.** The pin writer computes each row's
   `||k_row - k_n||_1` in double-double from `pi = PI + PI_LO`, `PI_LO = 1.2246467991473532e-16`. A component `pi`
   sits on the grid as `-pi = c(0)`. That is the same node, since `U` and `G` repeat over `2 pi` on each axis: each
   frame takes an axis in two half hops or one whole hop. The `theta` rows hold the exact `k`, offset `0`, as
   section 10 says.
10. **The order of the rows within an orbit** is the lexicographic order of the `f64` triple `(k1, k2, k3)` as the
    row holds it. For a component `pi`, that is its grid value `-pi`.
11. **Multi-value results.** `ls_sincos` returns 2 values, `ls_walk` 4, the sub-step and the matrix product 8.
    Functions returning several values are core WebAssembly (2.0). G-LS-B validates with SIMD, relaxed SIMD, bulk
    memory, threads and reference types off, as `build_landscape.sh` runs.
