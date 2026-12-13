# ODD-PLACE-1 stake: adversarial review before freeze

Stake reviewed: `conformance/unify/ODD_PLACE1_STAKE.md` at `cdfdf36b`. Read with: BREAK-RANK-ONE-3 stake and results,
`lean/CIRISHolon/SixCopies.lean`, `br3ref.rs` (working copy in `wt-s1xbr3`, with the `place=` / `shift=` options),
`br1ref.rs`, the frozen `moving_read.rs` and `held_reads.rs`, `odd_place1_run/drive.sh`, and the kernel's pin scripts.
Nothing was run. Every check below is reading or hand arithmetic, off the staked box.

## Verdict

**Do not freeze as is. Freeze after fixes.** The instrument does what the stake says, mechanically. Arm O, read
first and then the walk with the period from place 1 to place 1 and tokens `(54 b + 3) mod 24`, sits on the place-1
block's sector 3. The gates and plants are sound apart from minor points. The blocker is what the lines are said to
state. Sector labels belong to the place where the block is built. The first sub-step carries the place-0 sector `s`
onto the place-1 sector `s + 3`, because it moves every site three half-cells, not only the plane. So the place-1
`B_3` that arm O reads is the place-0 `B_0` one half-step later: the same half that G-ZERO's read wears. The place-1
`B_0` that line K finds kept is the place-0 `B_3`: the half that is already left alone. The forecast O-ODD with
K-HALF would therefore show that a read riding the front wears the **same** half at the odd place. Section 7 says it
wears the **other** half. Read in place-0 labels, the answer also follows by counting from `SixCopies`, with no run
needed. Either restate sections 1, 5 and 7 in one labelling, or change the question.

## Findings

**1. BLOCKER: the sectors of arm O are the place-0 sectors moved by 3, so O-ODD and K-HALF state the opposite of
section 7.** *(Verified by hand arithmetic.)*
- The place-1 period is `B^(1)(k) = S_0(k) B^(0)(k) S_0(k)^-1`. Here `S_0 = rot(0, 3 k_0 / 2)` is the first
  sub-step on V-C, with `SUBS[0] = (0, 1.0)` times 3 (`held_reads.rs:719`, `beat_from_n` with `place = 1`).
- At copy `j` the momentum is `k + (2 pi j / 3)(1,1,1)`. The half-angle there is `3 k_0 / 2 + pi j`, so
  `S_0(copy j) = (-1)^j S_0(k)`. The place-1 band `+` spinor is the same at all six copies and equals
  `S_0(k) u^(0)` times one phase common to the copies. Write `U = diag_q S_0(k + q(1,1,1))`, the exact unitary that
  takes the place-0 block to the place-1 block. Then
  `U B_s^(0) = e^(i a) B_(s+3)^(1)`.
- AS1's `psi_0` sits on copies 0, 2 and 4, where the sign is `+`. So `U psi_0^(0) = e^(i a) psi_0^(1)`.
- This is `SixCopies.half_step_keeps_class_flips_parity` applied to every site and not only to the plane: the
  sub-step moves both the state's sum and the front by `+-3` half-cells. The plane and the state keep their
  relative sector.
- So, with the forecast outcome: arm O's read sector `{3}` is the place-0 `B_0`, the half G-ZERO's read already
  wears. The kept `w_0 = 1/2` of line K is the place-0 `B_3`, the half G-ZERO already found kept.
- Section 7's first bullet ("the half ... that the read at the beat's start does not touch is the half read at
  the odd places") is the reverse of what O-ODD with K-HALF shows. The O-EVEN bullet ("the plane would not ride
  the front") is also misread: O-EVEN in place-1 labels is a read on the other physical half.
- Plant PO (place 1, plane `54 b`) is in fact the read that wears the place-0 untouched half. Pulled back through
  `S_0` it sits on the planes `54 b +- 3`, which is sector 3 at place 0. Arm S does the same at place 0.
- **Smallest fix:**
  - Choose one labelling and use it in sections 1, 2, 5 and 7. In place-0 labels, report arm O's vectors as
    `U B_s^(0)`: build them at place 0 and carry them by `S_0`, or relabel the place-1 sector `s` as `s - 3`. The
    forecast then becomes "O-EVEN, K-HALF: a read that rides the front wears the same half at every place".
  - Mark that forecast as forced by the counting (`odd_places`, `half_step_keeps_class_flips_parity` on sites and
    plane together). The stake must not present it as an open test of a theorem.
  - If the campaign's real question is "what reads the untouched half", that read is a plane three half-cells off
    the front: arm S, or PO at place 1. That is a different stake, with its own source for the offset.

**2. MINOR: G-SHIFT's bar `z_R` is borrowed.** *(Inferred by reading.)*
- `z_R = 1.3642e-11` is BREAK-RANK-ONE-1's bar for the class rate `a(h) = (4 G(h/2) - G(h)) / h`, a fitted slope
  divided by `h`. `Gamma_3` is `-ln F(1)` of one beat.
- The shift is an exact symmetry. `D = diag(e^(-i q 3/2))` commutes with the walk, which is diagonal in `q`, and
  `phi(sigma + 3/2) = D phi(sigma)` (`moving_read.rs`, `Block::phi`). So arm S differs from G-ZERO only by the
  rounding of `q * sigma` in `cis`. That is about `1e-16` on `-ln F(1)`, with `F(1)` between `0.78` and `0.94`.
- Floating point cannot break `z_R`, so the gate is sound but about `10^3` looser than it needs to be.
- **Fix:** use BREAK-RANK-ONE-3's derived bar for a rate in one beat, `n eps = 1.07e-14`, divided by `F(1)`, or say
  why `z_R` is used.

**3. MINOR: line K's `w_3 < 1/2 - 1e-3` is underived.** *(Inferred, with arithmetic as a guide.)*
- At `h = 2/512`, G-ZERO's class rate `1.194707e-1` per unit `h` gives about `4.7e-4` a beat. Over 512 beats that
  takes `w_3` near `0.3` to `0.4`, so the margin is large. On place 0 the rate is the same at every mode, and
  Channel A's loss does not depend on the band spinor, so place 1 should not produce a near-zero mode.
- The `1e-3` still sits on no derived edge.
- **Fix:** use the stake's own read-sector test, `|ln(2 w_3)| > z_W`. Or derive `1e-3` from the floor `3f` and the
  rate.

**4. MINOR: PB as built is not PB as written.** *(Verified by reading `drive.sh`.)*
- `drive.sh` makes PB from `drawn S PB`: arm S's requests, with place 0, the plane `+3` and vectors built at place 0.
  The stake says "the referee's 96 requests written at place 0".
- Both versions are convicted. The place enters every one of the `2L` blocks `B_q`, and `S_0(k + q)` is not `+-1` at
  copies with `q` off the copies (for example `m_0 = 0`, `q = 2 pi 2 / 12`, angle `pi / 2`). But as built, PB
  differs from arm O in its vectors and in its physics, so it shows only that the comparison is live. It does not
  show that the place alone changes the bits.
- **Fix:** state PB as built, or build it as arm O's 96 requests with only the `place` field set to 0.

**5. MINOR: "It tests none of these files" is not quite true.** *(Inferred by reading.)*
- K-HALF's first clause, `w_0 = 1/2` to rounding, and line O's unread sectors are `unread_half_untouched` evaluated
  on the kernel.
- The run checks the theorem's hypothesis `hoff` on this channel: Channel A's Kraus operators vanish off the plane,
  `P_on B_s = 0` for `s != 2 sigma mod 6`. It does not check the theorem itself. That is fine, but the stake should
  say so in those words.
- `class_half` proves `1 / card = 1/2`. The weight `1/2` of `psi_0` on each sector is the arithmetic
  `|sum_(j even) 6^(-1/2) 3^(-1/2)|^2 = 9/18`. The witness line overstates what the theorem says.

## Checked and found sound

- **Units, item 1.** `front_partial(subs, 1) = 3 / 2` cells on V-C, so `2 sigma = 54 b + 3` in half-cells, mod
  `2L = 24`. `Block::phi` uses `q = 2 pi m / L`, `m = 0 .. 23`. Its component at copy `m = 4 j` is
  `e^(-2 pi i j (2 sigma) / 6)`, so the read touches the block's sector `2 sigma mod 6`. Tokens `54 b + 3` give
  sector 3 on the block where the vectors are built, at either place.
- **Read order.** The request is "each read of the token, then the walk" (`br1ref.rs` header; `fidelity_series`).
  `B_s` at place 1 is supported on the block's diagonal sites with sum `s mod 6`.
- **The place in the kernel.** The plane comes from the token and not from `Plane::sigma`. The place enters only
  through `spec` → `Block::new` / `sxr_block(..., place, ...)` (`mr1_run.mjs:34-39`, `d1_blockx.wat:141-153`).
- **G-SHIFT, read sectors `{3}` on arm S.** This is exact by the translation `D`, which maps G-ZERO's `B_0` to
  `B_3`. Plant PS (`54 b + 1`) puts the read on sector 1, so the read sectors are `{1}` and PS is convicted at every
  mode.
- **Line O, item 3.** Unread sectors are invariant exactly: `K_0 B = B` and `K_1^dag B = 0` when `P_on B = 0`. So
  only rounding remains, about `1e-13`, as in G-ZERO's `2.567e-13`, against `z_W = 5.457e-12`. Read sectors lose
  order one at strengths from `1/4` to `3/4`. O-ODD, O-EVEN and O-OTHER are mutually exclusive and cover every case.
  K-HALF and K-OTHER are exclusive and exhaustive.
- **Line K, item 4.** `|<B_0|psi_0>|^2 = 1/2` exactly at any place, and the read leaves `<B_0|rho|B_0>` exact. So
  `abs(ln(2 w_0)) <= z_W` is the rounding bar for a kept weight, the same quantity as G-ZERO's.
- **PT.** Every token differs by 3 mod 24, so G-TOKEN fails on every request.
- **PO.** It moves line O to O-EVEN in place-1 labels, so it leaves O-ODD for certain.
- **PK.** The diluted read acts on every site, so `w_0` moves by far more than `z_W`. BREAK-RANK-ONE-3's P1 gave up
  to `0.69` at strength `1/2`.
- **Modes.** `vc_modes` selects modes by the cone at place 0. The place-1 period is a conjugate, with the same axis
  length, so the set of 1,296 modes is the same.
- **Item 7.** The kernel's `sxr_block` takes the place and refuses it out of range (`d1_blockx.wat:146`). The certified
  pin scripts exercise places other than 0: `pinsra.json` has 57 block calls at place 1 on the V-C sub-steps at
  `L = 9`; `pinsrk.json` has 14 at place 1; `pinsr.json` has places 1, 2 and 7. With G-BITS on top, the place-1 path
  is covered.
- **Witnesses.** Every theorem named exists in `SixCopies.lean` and `ForcedThree.lean`. The numbers cited from
  G-ZERO (`Gamma_b`, `2.567e-13`, `1.194707e-1`, `z_W`, `z_R`) match `BREAK_RANK_ONE3_RESULTS.md`.

## Could not check

- The host `odd_place1_run/tools/odd_host.mjs` was not read line by line: how it picks `h = 2/512` out of the two
  `h` in the `pin` requests, and how it forms the read-sector sets.
- Nothing was run. The equivalence in finding 1 is exact arithmetic on the copies. A small run off the staked box
  would show the relabelling directly: for example at `L = 6`, compare place-1 `B_3` with `S_0`-carried place-0
  `B_0`.
- The referee stage's `place=` / `shift=` code in `wt-s1xbr3` is uncommitted. Its mtime, `20:47`, is after the
  stake commit at `20:46`.
