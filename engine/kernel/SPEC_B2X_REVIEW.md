# Review of SPEC_B2X (the kernel extension `{E-SHIFT, E-BATH, E-COUP}`)

- Reviewer: adversarial reviewer (fresh agent, Claude Opus 5.5), blind to every other review, log and session note
- Date: 2026-12-09
- Document reviewed: `engine/kernel/SPEC_B2X.md`, DRAFT, commit `0add359a` (the working tree has no diff against it)
- Read to check it: `B2_BRIDGE_STAKE.md`, `B2_BRIDGE_RESULTS.md`, `B2_BRIDGE_CORRESPONDENCE.md`, `B2_BRIDGE_RUN.txt`,
  `B2_BRIDGE_AMEND1.md`, `BARRINGTON2_STAKE.md` (the B_1 derivation), `SPEC.md` section 7, `SPEC_S1.md`, `SPEC_S1R.md`,
  `SPEC_L2.md` section 6, `b2/85_barrington2.wat`, `holon-closure/src/b2_bridge_ref.rs`, `barrington2_ref.rs`,
  `frames_exact.rs`, `holon-kernel-ref/src/coarse.rs`, `src/b0_loop1.wat`, `lean/CIRISHolon/Read.lean`,
  `StraightLine.lean`, `Antiparticle.lean`, `PRIOR_ART.md` C37 and C38, `conformance/gravity/MISFITS.md`, `Audit/prereg_audit.py`.
- `python3 -I Audit/prereg_audit.py engine/kernel/SPEC_B2X.md`: **ADMITTED** (every witness resolves; the keyword
  audit sees nothing uncited). The findings below are the structural ones the keyword audit cannot see.
- Numerical checks: every identity was checked by algebra, and the closed forms numerically at `h = 0.3` and `g = 0.3`.
  Both points are outside the staked set `H`. The only staked-point numbers used are those B2-BRIDGE already printed.

## MUST FIX

**M1. The spine paragraph is false, and XG3 re-tests a proved theorem (M-SPINE-UNREAD).** Section 1 says: "None of these
says the read has a reversible form that can be kept. This contract reads that object." `lean/CIRISHolon/Antiparticle.lean`
proves that object, with the same generator `(n . s) (x) s_x` and the same fresh bath `|0><0|`:
- `readUnitary_unitary`: the contact is unitary;
- `readUnitary_add`: `U(n, t1 + t2) = U(n, t1) U(n, t2)`, so `m` contacts at `g` are exactly one contact at `m g`;
- `dilatedRead_eq_kraus` and `dilatedRead_bloch`: tracing `B` gives `Read.read n (cos 2g)`.

XG3's criterion, "the trace over `B` must give back `Read.read_mixture`'s map", is `dilatedRead_bloch`. LX2's Arm S
composition is `readUnitary_add`.
*Fix:*
- Add `witness:` lines for `CIRISHolon.Antiparticle.readUnitary_unitary`, `readUnitary_add`, `dilatedRead_eq_kraus`
  and `dilatedRead_bloch`.
- Rewrite the section 1 paragraph to say the spine proves the reversible form and its trace.
- Recast XG3 as a gate on the instrument, whose criterion is `dilatedRead_bloch` at S1R's widths. It no longer reads a
  new object.
- Recast LX2 as reading the object the spine names: by `readUnitary_add`, the `m`-contact block is the contact at angle
  `m g`. The quantity read is then X2's implementation of that object against `b2.wasm`'s and against the closed form
  (see M6).

**M2. The programs are not binding call sequences, so the bit pins cannot be written from the contract.** Section 8 gives
the generators as matrix products, but the header binds "operation order" and XG1 compares bits. Four things are
unspecified:
- **The starting modes.** `mA` and `mB` are in `x2_digest`, and the programs reach each frame "from the side's current
  mode". The `x2_init(mA, mB, kind)` that opens the **generators** and **carry** scripts is never given.
- **Frames on both sides at once.** For `(a (x) u4)` and `(ai (x) I)` in `W(c^-1)`, the order of `x2_frame(0)` and
  `x2_frame(1)` is unstated. The two orders give different f64 bits.
- **Arm S.** "Replaces each `K` by `m(g)` contacts" can be read two ways. One is `y`, `contact`^m, `yi`. The other is
  (`y`, `contact`, `yi`)^m. They are equal as operators and differ in f64.
- **The probes.** "The six probes" are presumably kinds `0..5` (B2-BRIDGE's six), but kind 6 also exists.

*Fix:* add a table in section 8. Give one row per generator and per arm, with the literal call list: `x2_init`
arguments, then every `x2_shift(side, d1, d2, d3)` with its `d`, every `x2_frame(side)` and every `x2_contact(h, 1)`, in
time order. Name the probe kinds.

**M3. XG4 reads data that no script produces, and that XG1 does not pin.** XG4 needs four things:
- the traced `|+>` probe's keep after one contact "for every `h` of `H`";
- `2 cg sg` at every `h`;
- the alignment identity "on each probe";
- the exact `U_read(e_3, pi/4)`.

The **tomography** script runs only `h = 3/T` for four `T`, on axis 0. The **carry** script runs the Arm S programs, not
single contacts. No script runs single contacts at `h = 1/2, 1, 3/2, 2`, or `x2_align`.
"Transverse keep" also names no axis: transverse to `e_3` (axis 1) or to `n_S1R` (axis 0).
*Fix:* add a **keep** script to section 7, pinned under XG1:
- for each `h` in `H` and each of the six probes: `x2_contact(h, 1)`;
- separately: `x2_align(1); x2_contact(h, 0); x2_align(0)`;
- at `h = 2`: the exact digest.

State that the keep is the factor on the Bloch components transverse to `e_3`, read from the `|+0>` probe after
`x2_contact(h, 1)`.

**M4. XG5's plant has no stated carrier, so it can be inert (M-PLANT-OBS, M-PLANT-SECTOR).** The **refuse** script does
not say what is in the register when it runs:
- No `x2_init` precedes it.
- `refusals2x` is not said to be reset by `x2_init`, so "counts `5`" depends on the script order.

The plant is the domain widened to `h <= 2.5`. Two states make it inert:
- On a zero register (nothing initialised), `x2_contact(2.25, 1)` leaves every amplitude at zero. Only the
  `stale2x` 0-to-1 flip moves the digest.
- On a register already stale (the last script before **refuse** is **tomography**, axis 0, which leaves
  `stale2x = 1`), the stale flip is absent too.

*Fix:*
- Open **refuse** with `x2_init(0, 0, 4)` (`|++>`; `s_3 (x) s_1 |++> = |-+>`, so a contact at `h = 2.25` moves the
  amplitudes, with `sg != 0`).
- State that `x2_init` sets `refusals2x <- 0`, or that it does not and the count is taken from a fresh instance.
- Write the plant's landing: `x2_digest` differs, through AMP2X (not only through `stale2x`).

**M5. The B-side frame and the tensor placement are never gated, so a wrong build passes every gate and the error is
recorded as a finding.**
- XG2 runs **frames32** on `x2_frame(0)` only, and its 225 shift checks are on side 0.
- XG4's exact check covers the contact alone, with no frame.
- XG1 compares the kernel with a referee written from the same text.

Suppose `x2_frame(1)` acts on the wrong index of the four amplitudes, or uses the Kronecker order of side 0. Then XG0 to
XG7 stay GREEN, and LX1 fires `LX1-MISMATCH`. The record would then say the kernel's transitions disagree with B2, when
the instrument is at fault. Every generator except `U_read` acts on `B`.
*Fix:*
- Extend **frames32** and XG2 to side 1: `x2_init(0, m, 0)` and `x2_init(0, m, 1)`, then `x2_frame(1)`. The exact arm
  must equal `I (x) frames_exact::frame::<32>(32, m)` on `32,768/32,768` modes, both columns, EXACT.
- Add a plant for XG2: `x2_frame(1)` applied to side 0's index. XG2 must turn RED, and the plant fails if XG2 stays GREEN.

**M6. Two LX2 clauses cannot fail for a correct composition, and the "not blind" paragraph omits this
(M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS).**
(a) The C_max clause, `C_max(K(g)) = 2 sqrt(t2) / (1 + t2) > tol_Cmax`, is a closed form in `h`. Its value is at least
`0.038` on all of `H`, whatever the build does. It reads nothing from X2. Section 10's "X2 constructs the first
(`C_max > tol_Cmax`)" therefore constructs nothing.
(b) The bar `max_f ||W_S(f) - C(f)||_2 <= g/2` holds by construction. `m(g) = round((pi/4)/g)` gives `|delta| <= g/2`.
BARRINGTON-2 (`BARRINGTON2_STAKE.md` lines 91 and 134) gives the norms in closed form:
- `2|sin(delta/2)|` for `a` and `c`;
- `2|sin delta| sin(pi/8)` for `y`;
- `2|sin delta| sin(pi/16)` for `x`.

All three are `<= g/2` for every `g`. The bar's outcome at every `h` of `H`, the four new widths included, is fixed on
paper before the run. Section 0's "What no run has read" is literally true, but it presents as open an outcome that is
known.
*Fix:*
- Measure C_max from X2's built `K(g)` (the four basis-probe columns, through `b2_mx4_makhlin` or the referee's Makhlin
  invariants). Compare it with `sin 2g` within a derived tolerance.
- Replace the bar clause with a comparison of X2's `||W_S(f) - C(f)||_2` against BARRINGTON-2's closed forms within
  `tol_carry`. That comparison is sharp and can fail.
- Keep `g/2` as the derived envelope, and say in section 0 that it holds by construction.
- In section 0, state that LX2's new content is the agreement of X2's implementation with `b2.wasm` and with the closed
  forms. It is not a blind physics outcome.

**M7. LX2's middle branch fires on two different failures, and "the `h = 2` clause" is ambiguous.** As written,
`LX2-CARRIED-AT-PI4` fires in two cases:
- X2 disagrees with `b2.wasm` beyond `tol_carry` at some `h < 2`. That is an implementation disagreement and should be
  recorded as a mismatch.
- The bar fails at some `h < 2`. That is an outcome.

A wrong contact at `h < 2` would therefore be recorded as "carried at `pi/4`". "The `h = 2` clause" is also not
defined: it could be only `W_S = C`, or also the X2-against-B2 clause at `h = 2`.
*Fix:* number the clauses: (L2a) X2 against `b2.wasm`; (L2b) the closed forms of M6; (L2c) C_max measured; (L2d) at
`h = 2`, `W_S = C`. Then write the branches:
- `LX2-CARRIED`: all clauses at all `h`.
- `LX2-CARRIED-AT-PI4`: (L2a) at all `h` and (L2d), and (L2b) or (L2c) fails at some `h < 2`.
- `LX2-MISMATCH`: anything else, including any failure of (L2a).

Exactly one branch then fires for every outcome, and an implementation disagreement can never read as a carry. Give
PLX2's expected branch by name (see S7).

**M8. The extension is overclaimed in its own sections 0 and 3 (M-WORD-NAMES-THE-WRONG-QUANTITY; add it to `misfits:`).**
Section 3 says "the coherent contact at the read's own keep", "`h` sweeps the read's whole width" and "S1R's read made
reversible at every width in between". Section 0 says the bridge is closed with "two things carried through the kernel's
own transitions".

S1R admits `h <= 3/16` and refuses `r1_init(2, 15, 0)` (`h = 1.5`). The widths `3/16 < h <= 2` are therefore E-COUP's
admitted domain, the extension B2-BRIDGE named (`B2_BRIDGE_CORRESPONDENCE.md` section 2, item 3). They are not a width
S1R's read has.

Of X2's transitions, only the frame symbol comes from a kernel transition (S1's `x3_step`, run once). The contact,
`x2_align` and `x2_shift` are new transitions.
*Fix:*
- Say "the Cayley keep `(1 - h/2)/(1 + h/2)`, S1R's formula, admitted by E-COUP up to `h = 2`". XG3 ties it to S1R's read
  at S1R's four widths.
- Say "two things carried through S1's frame and the extension's transitions".
- Name which route reaches `pi/4` in each part of `H`:
  - at S1R's own widths, `m(g)` contacts under E-BATH and E-SHIFT, with no width beyond S1R's;
  - at `h in {1/2, 1, 3/2, 2}`, E-COUP's widened domain.

## SHOULD FIX

**S1. The tolerance derivations count the wrong operations (the bars still hold).**
- *Section 9, `tol_short`, "a frame symbol is 125 terms (`125 * 16 u`)".* X2 does no 125-term f64 sum. The 125-term sum
  is exact (`Cyc<32>`). The f64 symbol is `to_f64` of the exact entry: 32 terms, error at most
  `32 * max_j |c_j| * u * 2^-e`, plus the error of TRIG2X's `l1_sincos`.
- *The count of frames.* `W(y)` and `W(x)` are 14 frames, not "at most 12":
  - `W(a^-1)`: `y`, `ai`, `y`, `yi`, `a`, `u4`, `yi` (7);
  - then `vyi` (1);
  - `W(a)`: `y`, `y`, `yi`, `u28`, `yi` (5);
  - then `vy` (1).
- *The count of contacts.* `W(y)` and `W(x)` hold two `K` blocks, so Arm S at `h = 3/4096` runs 82 contacts, not 41.
- *`b2_cos`.* BARRINGTON-2 bounds it at `4 u` on `[0, pi/4]`, not one ulp.

Restated, with B2's `4 u` per entry: `(82 + 14) * 4 * 8 u = 3.4e-13 <= 1e-12`.

**S2. B_1's inheritance covers only one `K` block.** "`2 sin(g/4) <= g/2`" bounds one block. Cite BARRINGTON-2's closed
forms for `y` and `x` (two blocks, M6). This also settles M6(b).

**S3. Section 10, "Three ways, as B2-BRIDGE" — name the leg per generator.**
- LX2 is two-way at every `h`: X2 and `b2.wasm`, plus the closed form `C(f)`. The QVM enters only LX1.
- In LX1, `b2.wasm`'s `b2_build_w_exact` exports `Wc`, `Wci`, `Wa`, `Wy` and `Wx` (codes 0 to 4).
  - `K(pi/4)` is reachable there only through code 6, the P3 plant path.
  - `U_read(e_3, pi/4)` is not built by `b2.wasm` at all. It is `b2_bridge_ref::u_read_e3_pi4_exact` (Rust), and it is
    not in `ExactSchedules` as LX1 says.
- State the B2 leg for each of the seven generators.
- For the two that have no `b2.wasm` export, say the comparison is X2, the Rust referee and the QVM.

**S4. `LX1-EXACT-ONLY` is narrower than its name.** Suppose the exact arm matches 7/7 and every f64 and QVM distance is
within `tol_short`, but `holon::stabrank` misclassifies, or `W(x)`'s 18-distribution check fails. That case falls to
`LX1-MISMATCH`.
*Fix:* "exact 7/7, and any other `LX1-THREEWAY-EXACT` clause fails". Also state how X2's states reach
`holon::stabrank`: narrow the exact arm to `Z[e^{i pi/4}]` (`Mx::narrow::<8>`). Say who rotates them into the X and Y
bases: host arithmetic, which is instrument code (M-INSTRUMENT-NOT-THE-STATEMENT).

**S5. The witnesses: three are missing and one is misattributed.**
- The alignment `R_y(pi/3)` carrying `n_S1R` to `e_3` is `Read.read_moved`.
- "The cone of `frame_moves_one_cell` is kept" should cite `StraightLine.cone_frames` (with `Reach.comp` and
  `reach_onsite`). `frame_moves_one_cell` is the mover carried one cell, not the cone.
- The claim under M-NONBIJECTIVE-STEP that "every X2 call is unitary" is `Antiparticle.readUnitary_unitary` for the
  contact.
- `Read.count_kept` plays no part (X2 carries no count). Say what it witnesses, or drop it.

**S6. Misfit contacts.**
- **M-WORD-NAMES-THE-WRONG-QUANTITY** (M8).
- **M-LEGS-SHARE-A-FOOT.** XG2 checks X2's frames against `frames_exact::frame`, and `barrington2_ref::ExactSchedules`
  is built from the same `frames_exact::frame`. State where the legs are independent: X2's symbol comes from S1's impulse
  (`x3_step`), and `b2.wasm`'s from its closed-form `$frame32`. State what LX1's exact clause still tests once XG2 holds:
  the composition and the contact.
- **M-RETRODICTION-AS-PREDICTION** or **M-SOLVED-THEN-PREDICTED** (M6(b)).
- **M-UNTESTED-GAP.** S1R has no read in `(3/16, 2]` to tie the contact to.
- **M-VACUOUS-SUCCESS.** Each gate should assert its work count, for example `4 x 4,096` for XG3, `8 x 6` for **keep**
  and `8 x 4 x 6` for **carry**.

Also, the M-HOMOG paragraph restates the uniformity that M-HOMOG warns about rather than discharging it. Say that no
locality claim is staked: the kick is mode-diagonal by construction.

**S7. Plants: where each is planted, and what it convicts on.**
- For each plant, say whether it is a one-line change to a copy of the fragment, the referee or the host, as SPEC_L2
  section 10 does.
- XG3's plant is stated on the probe `|0>` (`0.148461`, B2-BRIDGE's P-B6). The gate compares the reconstructed map on
  S1R's 4,096 flavours. State the landing on that quantity (max over the modes `> tol_short`).
- PLX2: say whether `b2.wasm` also gets `m + 1`. Name the branch it must fire: `LX2-CARRIED-AT-PI4` under M7's table if
  both get `m + 1`, `LX2-MISMATCH` if only X2 does.

**S8. XG6 and XG7 cannot run "unchanged" on the joined kernel.** They live in `gate_b2_bridge.mjs`, whose B0 pins
main's `kernel.wasm` by SHA-256 and goes RED on any joined kernel. XG0's "every earlier gate GREEN" then includes a gate
that is RED by construction.
*Fix:* state the standalone entry points for B3 and B4, and remove B2-BRIDGE's B0 from XG0's list until the lead
re-records it (section 11).

**S9. The function contracts are incomplete.**
- The return values of `x2_frame` and `x2_align`, and their refusals (`side` or `dir` outside `{0, 1}`, `imp2x = 0`).
- `x2_g` outside the domain.
- Which result of `$l1_sincos (result f64 f64)` (sin, cos) fills COS32 and which fills SIN32.
- The conjugation of `Cyc<32>` in coefficients (`c_0 -> c_0`, `c_j -> -c_{32-j}`).
- XC3's site index (`x + 32 (y + 32 z)`).
- How `2^(-e)` is formed.

Section 6 is binding, so each of these belongs there.

**S10. `Trig::Platform` has no gate.** Section 5 defines it, but no gate, bar or pin uses it. Either give it a gate
(the referee in Platform mode against Kernel mode, with a bar derived from `l1_sincos`'s error on `pi j / 32`), or drop
it.

**S11. Add an internal f64-against-exact gate.** After each generator at `h = 2`, X2's f64 arm should equal `to_f64` of
its own exact arm within `tol_short`. This catches an f64-path fault shared by the kernel and the referee before the
line reads it.

**S12. Complexity.** The text makes no claim about P against NP. That is correct, and there must be none. Add
B2-BRIDGE's one line: X2 sits inside BQP, and Brylinski universality is a statement about a gate set, with no bearing on
P against NP. This keeps section 10's universality paragraph from being read as more.

**S13. Say why E-SHIFT wraps modulo 32.** On S1's 64-half-cell lattice, the kick by `Delta m = 32` is the sublattice
sign `(-1)^x`, not the identity. The identification `m ~ m + 32` is sound because every displacement in one frame is
even (`dx, dy, dz in {-2, 0, 2}`), so `U(m + 32) = U(m)`. State this, and that the `|1>` column comes from the SU(2)
identity, not from a kernel run (XG2 checks it).

## What holds up

- **The generator algebra.** It is right factor for factor against `barrington2_ref::ExactSchedules`:
  - `W(c) = (I (x) u28) K` gives `C(iZ)`;
  - `W(c^-1)` gives `C(-iZ)`;
  - `W(a) = y_B^-1 W(c) y_B` gives `C(-iX)`;
  - `vy a vy^-1 a^-1 = exp(-i pi/4 s_2) = HZ`;
  - `vx a vx^-1 a^-1 = exp(-i pi/8 s_3) = x`.

  The time order of `K(g) = y_B^-1 U_read(e_3, g) y_B` is right (`y^-1 s_1 y = s_3`). The XG4 identity
  `(I (x) y) K(pi/4) (I (x) y^-1) = U_read(e_3, pi/4)` holds.
- **The alignment.** `R_y(pi/3) = [[N0, -0.5], [0.5, N0]]`. The time order `x2_align(1)`, `x2_contact(h, 0)`,
  `x2_align(0)` equals `R^dag U_n R = U_read(e_3, g)`. `n . s = [[n_2, n_0], [n_0, -n_2]]` is right.
- **The E-COUP formulas.**
  - `cg^2 - sg^2 = (1 - t2)/(1 + t2)` and `2 cg sg = sqrt(2h)/(1 + h/2) = sin 2g` (checked off `H`, at `h = 0.3`).
  - The exact `1/sqrt 2 = (zeta^8 - zeta^24)/2` and `i/sqrt 2 = (zeta^8 + zeta^24)/2`.
  - The exact probe encodings of kinds 4 to 6.
- **The memory table.** It is consistent: every region fits before the next offset, and the total is `0x10000`.
- **XG1's plant.** It cannot be inert: the `|00>` amplitude of `W(y)|+0>` is `1/sqrt 2`, and any bit flip changes the
  digest.
- **The other plants.** XG0's import plant, XG2's sign plant and PLX1 are active on nonzero carriers. XG4's unhalved
  width is active. The refusal count of 5 is right for the listed calls.
- **The quotations.** B2-BRIDGE's numbers are quoted as its results print them (`0.297123`, `0.488276`, the four `C_max`,
  the four `||W_S - C||` against `g/2`), and section 0 marks them as seen.
- **The writing.** There are no hedge words and no claim on P against NP. Every witness name resolves in Lean, and the
  audit admits the draft.
- **The ruling.** Section 11 correctly leaves the choice of base kernel, `BASE2X` and the re-record of B0 to the
  research lead.
