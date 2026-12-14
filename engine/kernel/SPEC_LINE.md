# The kernel, tier LINE: the read's line on the mesh. The contract the fork is written against

DRAFT 2026-12-14, committed alone for its one adversarial review. No fragment, referee line, pin or scene code exists.
Names, offsets and operation order are binding once frozen: the gates compare bits.

**What it is for.** The research lead's ruling R1(b) of 2026-12-14. The opening's scene 3 ("What a read does") on the
mesh shows a read turning part of a thing into its mirror. That is tier COPIES' read, `E = cos(theta) - i sin(theta)
tau_x`, and it has no line. `FRAME.md` says more: "A read looks along one line. What lies along that line is kept
whole. What lies across it fades a little." This tier draws that statement on the mesh, from the kernel's own numbers.

**What it rests on.**
- `CIRISHolon.Read.read`: `read n e v = e v + (1 - e)(n . v) n`. Its theorems:
  - `dot_read`: along `n` the vector is kept exactly;
  - `read_across`: across `n` it is multiplied by `e`;
  - `read_read`: two reads compose;
  - `read_mixture`: the read with keep `cos 2 theta` is doing nothing with weight `cos^2 theta` and the half-turn
    about the axis with weight `sin^2 theta`;
  - `count_kept`: the count is never changed.
- `CIRISHolon.Meeting`: the meeting, the reversible step under a read, shared by the thing and its partner.
  - `meet_whole`: the pair's whole is kept.
  - `meet_back`: the step with the other sign undoes it.
  - `let_go_loses`: the fading is what the partner carried away.
- `CIRISHolon.MirrorCarrier.carrier` and tier COPIES (`SPEC_COPIES.md`, frozen at `4b43562b`, with amendment 1).
- `CIRISHolon.OneClass.one_class_read`: the read on one copy leaves the other two as they were.

## 1. The step

The line read on copy `cls` at strength `u` about axis `a` (`a` = 0, 1, 2 for `x`, `y`, `z`) is the COPIES read with the
partner's half-turn `sigma_a` inserted:

    E_a = cos(theta) 1 - i sin(theta) (sigma_a (x) tau_x),     u = tan(theta / 2), as cp_set_read's Cayley form.

On the two lanes, the thing `T` and the mirror `M`, each a two-component spinor `(u, d)` at a site:

    T' = c T - i s sigma_a M,     M' = c M - i s sigma_a T,     c = cos(theta), s = sin(theta).

It is unitary, since `sigma_a (x) tau_x` is Hermitian and squares to one. At a site whose mirror holds nothing,
`T' = c T` and `M' = -i s sigma_a T`. The thing's state, taken over both lanes, becomes
`c^2 rho + s^2 sigma_a rho sigma_a`. On its flavour vector `B` that is exactly `read_mixture` with keep
`e = cos(2 theta) = c^2 - s^2`:
- the part along axis `a` is kept;
- what lies across is multiplied by `e`;
- the count is kept.

The mirror lane holds the partner's record of the meeting, and drawn in white it is what a read turns. With
`sigma_a = 1` the step is COPIES' `E` exactly, which `MirrorCarrier.mix` fixes.

In real lanes, with `sigma_z (u, d) = (u, -d)`, `sigma_x (u, d) = (d, u)` and `sigma_y (u, d) = (-i d, i u)`, each
written component by component in section 3 of the frozen contract with operation order fixed: both outputs from the
OLD values, each product formed first, then one sum.

## 2. The tier: a fork of COPIES

The tier is `kernel_line.wasm`, built by `build_line.sh` from `src_line/*.wat`, on pages of its own. It is a fork of
tier COPIES' certified lanes kernel (`kernel_copies.wasm`, COPIES_RESULTS.md) with:
- the memory, the walk, the consolidator, the marks and every COPIES export unchanged;
- one more export, `ln_set_line(c: i32, u: f64, a: i32) -> i32`, which sets a pending line read on copy `c` about
  axis `a`. It takes COPIES' range tests on `c` and `u` and returns `3` for `a` outside 0 to 2, changing nothing. It
  is applied where COPIES applies its read, at the beat's two ends;
- one more export, `ln_now(c: i32, u: f64, a: i32) -> i32`, which applies the line read at once, with no travel, then
  runs the consolidator. The gates read the law through it;
- one more call to the consolidator: per copy `v` the thing's flavour vector over both lanes and every site, `B_v`,
  in OUT slots `44 + 3 v + k`, `k` = `x`, `y`, `z`. Each component is a sum from `+0.0` in site index order:
  - `Bx = 2 (u_re d_re + u_im d_im)`;
  - `By = 2 (u_re d_im - u_im d_re)`;
  - `Bz = (u_re u_re + u_im u_im) - (d_re d_re + d_im d_im)`;

  each formed per lane, then the thing's lane plus the mirror's.

Its referee is `holon-kernel-ref/src/line.rs`, `pub struct Line`, the COPIES referee with the step and the sums, `std`
and `holon_draw` only. It joins the lanes kernel later by digest. On the page it is slot 7 (`SLOTS = 8`); scene 3 takes
it, and the COPIES slot stays scene 1's, scene 4's and scene 14's.

## 3. Gates (each compares the kernel with the referee, with tier COPIES, or with a derived number)

- **G-LN0, the build.** The validator accepts, 0 imports, the pages fixed, COPIES' 17 exports and the 2 new ones and
  no other, the instruction census of G-C0.
- **G-LN1, the referee in every bit.** Scripts as G-C1's, drawn from splitmix64 with seed 4, with `ln_set_line` and
  `ln_now` among the calls: every region of every call bit for bit, and OUT slots 44 to 52.
- **G-LN2, the fork is COPIES with no line read.** COPIES' 48 pinned scripts replayed on this tier: every byte equal
  to COPIES' pins.
- **G-LN3, the read's law** (`dot_read`, `read_across`, `count_kept`). On a copy whose mirror holds nothing, at
  frames 0 to 9 of the unread stream (starts 1 and 3), before and after `ln_now(c, u, a)` with `u` in `0.25`, `0.5`,
  `1.0` and each axis. The law holds exactly when the partner's lane starts empty: a mirror that already holds part of
  the thing meets it again, and that is `Meeting.lean`'s general step, not `read_mixture`.
  - `B_c`'s component along `a` is kept within `B_al`;
  - the two across are multiplied by `e = (1 - q)^2 - (2u)^2` over `(1 + q)^2`, with `q = u u`, within `B_ac`;
  - the copy's count `n_c` is kept within `B_n`.

  The bounds are derived in the frozen contract from the step's rounding, per the frozen COPIES bars.
- **G-LN4, the meeting runs backward** (`meet_back`). `ln_now(c, u, a)` then `ln_now(c, -u, a)` returns every lane
  of copy `c` to its start within `2.2e-16` per value. The whole, thing plus mirror, is kept through each step
  (`meet_whole`).
- **G-LN5, one copy only** (`one_class_read`). The two copies the line read does not sit on are their unread selves in
  every bit.
- **G-LN6, two reads are one stronger read** (`read_read`). Two `ln_now` about one axis with keeps `e1` and `e2`
  multiply the across part by `e1 e2`, within the bound. This holds only where the mirror held nothing before the
  first read. The gate takes the second read from a fresh mirror, as the scene does between beats.

**Plants.** Each must turn its gate red:
- P-LN0: an extra export;
- P-LN1: one byte of a pinned record;
- P-LN2: the consolidator's `By` term written with the wrong sign, which breaks only the new slots. G-LN2 compares
  COPIES' bytes, so P-LN2's twin is P-LN2b: the line read applied with `ln_set_line` pending when it should not be;
- P-LN3: `sigma_a` taken as `1`, the COPIES read, so that the across part keeps `cos^2 theta` of its length in place
  of `e`;
- P-LN4: the mirror's line `M' = c M + i s sigma_a T`, so that the step no longer runs backward;
- P-LN5: the read applied to copy `(cls + 1) mod 3`;
- P-LN6: `e` formed as `c^2` in the referee's bound check, which G-LN6 convicts against the kernel.

## 4. The scene

Scene 3 on the mesh takes the line read on copy one about `z`, `u = 0.5`, at the beat's two ends.
- **The picture:** the thing's cloud, the mirror's in white beside it, as now. Two bars over the cloud, from the
  kernel's OUT: "along the line", `B_z`, kept; "across", `sqrt(Bx^2 + By^2)`, fading at each read. Each bar is
  labelled.
- **The card:** five sentences from `FRAME.md`, inside the reading gate. They are counted with the test's rule, and
  the rule is to be stated in the frozen contract:
  - "Each frame, things travel and are then read."
  - "A read looks along one line."
  - "What lies along that line is kept whole."
  - "What lies across it fades a little."
  - "The part that fades shows in white."

  These are 8, 6, 8, 6 and 7 words, 35 in all, a 11.75 s hold.
- **The start:** the thing starts with a flavour vector across `z` as well as along it, `cp_init` start 3 or a start
  this contract adds, so that both bars stand at the start. The scene says which in the frozen contract.

## 5. What it states

The tier computes the line read on the mesh, bit for bit with its referee. The law it shows, along kept, across
multiplied by the read's keep and the count kept, is `Read.lean`'s, and the gates check that the kernel's numbers carry
it. The step under it, which runs backward and keeps the whole, is `Meeting.lean`'s. Which line the walk's own reads
take, and their strength, is campaign 44's.
